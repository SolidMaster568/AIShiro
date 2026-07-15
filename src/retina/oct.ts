import { smoothstep, clamp } from './rng'
import type { FundusGeometry } from './fundus'

/**
 * OCT B-scan model.
 *
 * A B-scan is a cross-section taken along one line across the retina. Crucially
 * it is derived from the *same* geometry the fundus was drawn from, so the two
 * panels agree by construction rather than by art direction:
 *
 *   - drag the line onto the fovea and the foveal pit appears, because the pit
 *     is computed from the true 2-D distance to the fovea
 *   - drag it onto the nerve head and the cup excavation appears
 *   - every vessel the line crosses on the fundus casts a shadow column in the
 *     B-scan, because light really is blocked by blood
 *
 * Depth is normalised 0..1 (0 = vitreous, 1 = deep choroid).
 */

/** Retinal layers, inner → outer, with their share of total thickness. */
export const LAYERS = [
  { key: 'RNFL', label: 'Nerve fibre layer', frac: 0.115, inner: true },
  { key: 'GCL', label: 'Ganglion cell layer', frac: 0.125, inner: true },
  { key: 'IPL', label: 'Inner plexiform', frac: 0.105, inner: true },
  { key: 'INL', label: 'Inner nuclear', frac: 0.105, inner: true },
  { key: 'OPL', label: 'Outer plexiform', frac: 0.08, inner: true },
  { key: 'ONL', label: 'Outer nuclear', frac: 0.26, inner: false },
  { key: 'ELM', label: 'External limiting membrane', frac: 0.035, inner: false },
  { key: 'EZ', label: 'Ellipsoid zone', frac: 0.055, inner: false },
  { key: 'RPE', label: 'Retinal pigment epithelium', frac: 0.06, inner: false },
  { key: 'CHOROID', label: 'Choroid', frac: 0.06, inner: false },
] as const

export type LayerKey = (typeof LAYERS)[number]['key']

export interface Shadow {
  /** Normalised x on the B-scan. */
  x: number
  /** Half-width of the shadow column. */
  w: number
  /** 0..1 opacity of the cast shadow. */
  strength: number
  vein: boolean
}

export interface OctScan {
  scanY: number
  samples: number
  /** boundaries[i][s] = depth of the top of layer i at sample s. Length LAYERS+1. */
  boundaries: number[][]
  shadows: Shadow[]
  /** Per-sample RNFL thickness in normalised depth units. */
  rnfl: number[]
  /**
   * Per-sample RNFL deficit, 0..1, relative to what is expected *at that
   * location*. Thin RNFL is only a finding where RNFL should be thick — this
   * is what the overlay highlights, not raw thickness.
   */
  deficit: number[]
  /** True where the B-scan is inside the optic nerve head. */
  discMask: number[]
  crossesDisc: boolean
  crossesFovea: boolean
  /**
   * Mean RNFL in µm measured across the peripapillary annulus only.
   *
   * This restriction is the whole point. RNFL is ~100 µm around the nerve head
   * and ~35 µm at the macula, and both are normal. Averaging across the whole
   * slice and comparing to the peripapillary reference reports healthy macular
   * retina as pathological — a false alarm a clinician would spot instantly,
   * and exactly the sort of thing that destroys trust in a decision-support
   * tool. If the slice misses the annulus we report nothing at all.
   */
  rnflMicrons: number
  /** Whether this slice actually crosses the peripapillary annulus. */
  peripapillary: boolean
  /** Central subfield thickness in µm, the number a clinician actually quotes. */
  centralMicrons: number
}

/** Normalised depth 1.0 corresponds to this many microns of tissue. */
const DEPTH_MICRONS = 1000

/**
 * The peripapillary measurement annulus, in disc radii from the disc centre.
 * Clinical RNFL is quoted from a ring scan around the nerve head — roughly a
 * 3.4 mm circle on a ~1.8 mm disc — and the ~90 µm reference belongs to that
 * ring and nowhere else.
 */
const PERIPAPILLARY_INNER = 1.35
const PERIPAPILLARY_OUTER = 3.6

/**
 * Radius of the central subfield — the central 1 mm circle on the ETDRS grid,
 * so 0.5 mm out from the foveal centre. The imaged field is ~13 mm across.
 */
const CENTRAL_SUBFIELD_R = 0.5 / 13

/**
 * Which vessels does the scan line cross, and how hard do they shadow?
 * Only inner-retinal vessels of real calibre block enough light to matter.
 */
function computeShadows(geo: FundusGeometry, scanY: number): Shadow[] {
  const raw: Shadow[] = []

  // Only the segments bucketed at this scan depth can possibly cross the line.
  const buckets = geo.yIndex.length
  const bucket = clamp(Math.floor(scanY * buckets), 0, buckets - 1)

  for (const i of geo.yIndex[bucket]) {
    const s = geo.segments[i]
    const lo = Math.min(s.y1, s.y2)
    const hi = Math.max(s.y1, s.y2)
    if (scanY < lo || scanY > hi) continue

    const span = hi - lo
    const t = span < 1e-6 ? 0 : (scanY - lo) / span
    const x = s.y1 < s.y2 ? s.x1 + (s.x2 - s.x1) * t : s.x2 + (s.x1 - s.x2) * t
    const w = (s.w1 + s.w2) / 2
    if (w < 0.0022) continue

    raw.push({
      x,
      w: w * 0.62,
      strength: clamp(w * 46, 0.12, 0.8),
      vein: s.vein,
    })
  }

  // A vessel is many segments; where it runs near-parallel to the scan line it
  // produces a cluster. Merge them so one vessel casts one shadow.
  raw.sort((a, b) => a.x - b.x)
  const merged: Shadow[] = []
  for (const s of raw) {
    const last = merged[merged.length - 1]
    if (last && Math.abs(last.x - s.x) < 0.012) {
      last.strength = Math.max(last.strength, s.strength)
      last.w = Math.max(last.w, s.w)
      last.x = (last.x + s.x) / 2
    } else {
      merged.push({ ...s })
    }
  }
  return merged
}

export function buildOct(geo: FundusGeometry, scanY: number, samples = 260): OctScan {
  const boundaries: number[][] = Array.from({ length: LAYERS.length + 1 }, () => new Array(samples).fill(0))
  const rnfl: number[] = new Array(samples).fill(0)
  const deficit: number[] = new Array(samples).fill(0)
  const discMask: number[] = new Array(samples).fill(0)

  let crossesDisc = false
  let crossesFovea = false
  let rnflSum = 0
  let rnflCount = 0
  let centralSum = 0
  let centralCount = 0

  for (let s = 0; s < samples; s++) {
    const x = s / (samples - 1)

    // True 2-D distances from this point on the scan line to each landmark.
    const dFovea = Math.hypot(x - geo.fovea.x, scanY - geo.fovea.y)
    const dDisc = Math.hypot((x - geo.disc.x) / geo.discRx, (scanY - geo.disc.y) / geo.discRy)

    // The posterior pole is a bowl; the RPE reads as a shallow arc, deepest at
    // the pole and rising toward the periphery.
    const rpeFloor = 0.63 - 0.055 * (1 - Math.min(1, Math.abs(x - 0.5) * 2) ** 2)

    // Foveal pit. Inner layers are displaced away from the foveal centre, so
    // within the FAZ the retina is essentially photoreceptors only.
    const pit = 1 - smoothstep(0, geo.fazR * 1.65, dFovea)
    if (pit > 0.35) crossesFovea = true

    // Parafoveal thickening. The retina is not a flat sheet with a dent in it:
    // it is thinnest at the foveal centre (~220 µm), thickest in a ring about
    // 1 mm out (~320 µm), then settles (~280 µm). That rise-and-settle either
    // side of the pit is the foveal contour everyone who reads OCT knows by
    // sight, and without it the B-scan looks subtly synthetic.
    const para = Math.exp(-(((dFovea - 0.086) / 0.055) ** 2))

    // RNFL thickens sharply toward the nerve head as axons converge on it.
    //
    // The multiplier is calibrated so a healthy peripapillary ring reads ~105
    // µm against the 90 µm reference, rather than sitting just under it and
    // painting every normal sector red. Superior and inferior sectors run
    // thickest in a real eye, which is the headroom the wedge then eats into.
    const rnflBoost = smoothstep(3.4, 1.05, dDisc) * 4.4

    // Inside the disc there is no photoreceptor layer and no RPE — the tissue
    // is excavated into the cup.
    const inDisc = smoothstep(1.12, 0.86, dDisc)
    discMask[s] = inDisc
    if (inDisc > 0.4) crossesDisc = true

    // Calibrated against real numbers: ~280 µm settled, ~220 µm at the foveal
    // centre, ~320 µm at the parafoveal ring. The central-subfield readout is
    // the figure a clinician actually quotes, so it has to land in range.
    let thickness = 0.281
    thickness -= pit * 0.088 // the pit
    thickness += para * 0.036 // the parafoveal ring
    thickness += rnflBoost * 0.016 // peripapillary bulk

    // Glaucomatous inferior RNFL loss. The wedge on the fundus and the thinning
    // here are the same lesion described by two modalities — they must agree.
    const wedgeDir = Math.atan2(scanY - geo.disc.y, x - geo.disc.x)
    const wedgeDelta = Math.abs(Math.atan2(Math.sin(wedgeDir - geo.wedge.angle), Math.cos(wedgeDir - geo.wedge.angle)))
    const inWedge = smoothstep(geo.wedge.spread * 1.5, geo.wedge.spread * 0.5, wedgeDelta)
    const wedgeReach = smoothstep(3.8, 1.0, dDisc)
    const atrophy = inWedge * wedgeReach

    const ilmBase = rpeFloor - thickness
    let ilm = ilmBase + inDisc * 0.16 // plunge into the cup

    // Cup floor profile — the excavation is deepest at the disc centre.
    if (inDisc > 0.01) {
      ilm = ilmBase + inDisc * (0.055 + geo.cupRatio * 0.2) * (1 - Math.min(1, dDisc) ** 2 * 0.45)
    }

    boundaries[0][s] = ilm

    let cursor = ilm
    const usable = Math.max(0.02, rpeFloor - ilm)

    for (let i = 0; i < LAYERS.length; i++) {
      const layer = LAYERS[i]
      let frac = layer.frac

      if (layer.inner) {
        // Inner layers vanish into the pit and are thinned by the wedge defect.
        frac *= 1 - pit * 0.96
        if (layer.key === 'RNFL') {
          frac *= 1 + rnflBoost
          // Glaucomatous loss thins the wedge to roughly 60% of its sector —
          // enough to fall clearly below reference without erasing the layer,
          // which is what early-to-moderate damage actually looks like.
          frac *= 1 - atrophy * 0.42
        }
      } else if (layer.key === 'ONL') {
        // ONL thickens at the fovea as cone pedicles pack in.
        frac *= 1 + pit * 0.85
      }

      // Photoreceptors and RPE terminate at the disc margin.
      if (!layer.inner && layer.key !== 'CHOROID') {
        frac *= 1 - inDisc
      }

      const h = usable * frac
      cursor += h
      boundaries[i + 1][s] = cursor

      if (layer.key === 'RNFL') {
        const t = boundaries[i + 1][s] - boundaries[i][s]
        rnfl[s] = t
        deficit[s] = atrophy
        // Clinical RNFL is measured on a ring around the nerve head, not
        // wherever the slice happens to fall. Only the annulus contributes.
        if (dDisc >= PERIPAPILLARY_INNER && dDisc <= PERIPAPILLARY_OUTER) {
          rnflSum += t
          rnflCount++
        }
      }
    }

    // Central subfield: the mean thickness over the central 1 mm.
    //
    // Weighted by radius, because it is an *area* mean and area grows with r —
    // the outer ring of that circle contributes far more of it than the centre
    // does. Averaging the samples evenly along the chord over-weights the thin
    // foveal centre and reports a healthy macula at ~240 µm, below the normal
    // floor. That is the same class of mistake as judging macular RNFL against
    // a peripapillary reference: right arithmetic, wrong measurement.
    if (dFovea < CENTRAL_SUBFIELD_R) {
      const w = Math.max(dFovea, CENTRAL_SUBFIELD_R * 0.04)
      centralSum += (rpeFloor - ilm) * w
      centralCount += w
    }
  }

  return {
    scanY,
    samples,
    boundaries,
    shadows: computeShadows(geo, scanY),
    rnfl,
    deficit,
    discMask,
    crossesDisc,
    crossesFovea,
    // A handful of stray samples is not a measurement; require a real crossing.
    peripapillary: rnflCount > samples * 0.06,
    rnflMicrons: rnflCount ? (rnflSum / rnflCount) * DEPTH_MICRONS : 0,
    centralMicrons: centralCount ? (centralSum / centralCount) * DEPTH_MICRONS : 0,
  }
}
