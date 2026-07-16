import { smoothstep, clamp, mulberry32, snoise } from './rng'
import type { FundusGeometry } from './fundus'
import type { Eye } from '@/store/viewerSlice'

/**
 * Humphrey 24-2 visual field, derived from the fundus geometry.
 *
 * This is the function axis of glaucoma, and the point of the module is that it
 * is *not* independently authored: the field defect is computed from the same
 * RNFL wedge the fundus draws. Structure predicts function. When a clinician
 * sees a wedge inferotemporally and a superior nasal defect on the field, those
 * two observations corroborating each other is the diagnosis.
 *
 * ## Coordinates, and why the mapping looks like an identity
 *
 * Fundus image space: +x right, +y DOWN. For OD the disc is nasal and lands on
 * the right of frame, so +x is nasal retina and +y is inferior retina.
 *
 * Field plot space (the standard HFA printout, drawn as the patient sees the
 * world): +x right, +y UP. For OD, +x is the temporal field.
 *
 * The eye's optics invert: superior field → inferior retina, temporal field →
 * nasal retina. Working that through both conventions:
 *
 *   - inferior retina (+y image, down) → superior field (+y plot, up)
 *   - nasal retina (+x image, for OD)  → temporal field (+x plot, for OD)
 *
 * So the numeric offsets carry across unchanged — `fieldAngle === wedgeAngle`
 * as a number, while meaning something entirely different. That is a coincidence
 * of the two conventions, not a missing transform. The check that it is right:
 * the optic disc is nasal retina, and an OD field plot really does put the blind
 * spot on the *temporal* (right) side. It does here too.
 *
 * Consequence for this eye: an inferotemporal wedge produces a **superior nasal**
 * defect — the textbook arcuate/Bjerrum scotoma with a nasal step.
 */

export interface FieldPoint {
  /** Degrees from fixation. +x right of plot, +y superior. */
  x: number
  y: number
  /** Measured sensitivity, dB. Higher is better; 0 is absolute. */
  db: number
  /** Age-corrected expected sensitivity at this location. */
  normal: number
  /** normal − db. Positive means loss. */
  deviation: number
  blindSpot: boolean
}

export interface VisualField {
  eye: Eye
  points: FieldPoint[]
  /** Mean deviation across the field, dB. Negative means depressed. */
  md: number
  /** Pattern standard deviation — localised (vs diffuse) loss. */
  psd: number
  /** Direction of the defect in plot space, radians, for the correlate demo. */
  defectAngle: number
}

/**
 * The 24-2 test grid: 6° spacing, 24° in every direction except nasally, where
 * it reaches 27° to catch the nasal step. 54 points.
 */
function grid(eye: Eye): Array<{ x: number; y: number }> {
  const rows: Array<{ y: number; xs: number[] }> = [
    { y: 21, xs: [-9, -3, 3, 9] },
    { y: 15, xs: [-15, -9, -3, 3, 9, 15] },
    { y: 9, xs: [-21, -15, -9, -3, 3, 9, 15, 21] },
    { y: 3, xs: [-21, -15, -9, -3, 3, 9, 15, 21] },
    { y: -3, xs: [-21, -15, -9, -3, 3, 9, 15, 21] },
    { y: -9, xs: [-21, -15, -9, -3, 3, 9, 15, 21] },
    { y: -15, xs: [-15, -9, -3, 3, 9, 15] },
    { y: -21, xs: [-9, -3, 3, 9] },
  ]

  // The two extra nasal points sit on the rows either side of the meridian.
  // Nasal is left of plot for OD, right for OS.
  const nasalSign = eye === 'OD' ? -1 : 1

  const pts: Array<{ x: number; y: number }> = []
  for (const row of rows) {
    for (const x of row.xs) pts.push({ x, y: row.y })
    if (row.y === 3 || row.y === -3) pts.push({ x: 27 * nasalSign, y: row.y })
  }
  return pts
}

/** Age-corrected hill of vision. Sensitivity falls off toward the periphery. */
function normalDb(r: number, age: number): number {
  const young = 30.5 - 0.052 * r
  // Sensitivity declines roughly 0.6–1 dB per decade after 20.
  return young - (age - 20) * 0.062
}

/**
 * The arcuate scotoma.
 *
 * Modelled in the Bjerrum region (~8–24° from fixation), sweeping from the blind
 * spot around fixation to the nasal meridian, and stopping dead at the
 * horizontal — nerve fibres do not cross the temporal raphe, so the defect can't
 * either. That abrupt edge at the horizontal is the nasal step, and its presence
 * is what makes a defect read as glaucomatous rather than as anything else.
 */
function arcuateDepth(x: number, y: number, defectAngle: number, nasalSign: number): number {
  // The defect occupies the hemifield the wedge points into.
  const hemi = Math.sign(Math.sin(defectAngle))
  if (hemi === 0 || Math.sign(y) !== hemi) return 0

  const r = Math.hypot(x, y)
  if (r < 4) return 0

  // Bjerrum band.
  const band = Math.exp(-(((r - 15.5) / 7.5) ** 2))

  // Sweep: weakest at the blind-spot end, deepening toward the nasal meridian
  // and holding right up to it, which is what produces the step.
  const phi = Math.atan2(Math.abs(y), x * nasalSign * -1) // 0 = temporal, π = nasal
  const sweep = smoothstep(0.15, 1.1, phi)

  return band * sweep
}

export function buildVisualField(geo: FundusGeometry, age = 64, seed = 8821): VisualField {
  const rng = mulberry32(seed)
  const nasalSign = geo.eye === 'OD' ? -1 : 1

  // See the header: the wedge's image-space angle is numerically the field's
  // plot-space angle. An inferotemporal wedge lands superior-nasal.
  const defectAngle = geo.wedge.angle

  // The blind spot is the optic disc projected into the field: ~15° temporal,
  // ~1.5° below the horizontal (the disc sits slightly above the fovea).
  const bsX = 15 * -nasalSign
  const bsY = -1.5

  const raw = grid(geo.eye).map((p) => {
    const r = Math.hypot(p.x, p.y)
    const normal = normalDb(r, age)

    const blindSpot = Math.hypot(p.x - bsX, p.y - bsY) < 4.5
    if (blindSpot) {
      return { x: p.x, y: p.y, db: 0, normal, deviation: normal, blindSpot: true }
    }

    // Localised arcuate loss, plus a mild generalised depression — real
    // glaucomatous fields usually carry some of both.
    const arc = arcuateDepth(p.x, p.y, defectAngle, nasalSign) * 21
    const diffuse = 1.4
    const noise = snoise(rng) * 1.1

    const db = clamp(normal - arc - diffuse + noise, 0, 40)
    return { x: p.x, y: p.y, db: Math.round(db), normal, deviation: normal - db, blindSpot: false }
  })

  // MD and PSD are computed over the seeing field; the blind spot is anatomy,
  // not loss, and including it would depress both.
  const seeing = raw.filter((p) => !p.blindSpot)
  const devs = seeing.map((p) => p.db - p.normal)
  const md = devs.reduce((a, b) => a + b, 0) / devs.length
  const variance = devs.reduce((a, b) => a + (b - md) ** 2, 0) / devs.length
  const psd = Math.sqrt(variance)

  return {
    eye: geo.eye,
    points: raw,
    md: Number(md.toFixed(1)),
    psd: Number(psd.toFixed(1)),
    defectAngle,
  }
}

/** Grayscale value 0..1 for a sensitivity, for the HFA-style plot. 1 = white. */
export function dbToGray(db: number): number {
  // HFA grayscale runs black (0 dB, absolute) → white (~35 dB, normal).
  return clamp(db / 34, 0, 1)
}
