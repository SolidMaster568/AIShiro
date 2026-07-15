import { mulberry32, snoise, clamp } from './rng'
import type { Eye } from '@/store/viewerSlice'

/**
 * Procedural fundus geometry.
 *
 * Everything here is generated, not photographed. That is partly a licensing
 * convenience and partly the point: the anatomy is a *model*, so it can be
 * queried. Findings sit at known coordinates, the scan line can ask which
 * structures it crosses, and the OCT engine reads the same geometry the fundus
 * was drawn from — which is exactly why the two panels can stay in register.
 *
 * All coordinates are normalised to a 0..1 field and scaled at draw time, so
 * the same geometry renders correctly at 320px or 1600px.
 *
 * Anatomy modelled (right eye, OD, standard orientation):
 *   - optic disc sits nasal to the fovea, which for OD places it right of centre
 *   - the fovea sits very slightly inferior to the disc centre
 *   - four vascular arcades leave the disc; the two temporal ones sweep above
 *     and below the macula and never cross it
 *   - the foveal avascular zone is genuinely avascular — branches are repelled
 */

export interface Vec {
  x: number
  y: number
}

export interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  w1: number
  w2: number
  vein: boolean
  depth: number
}

export interface Mottle {
  x: number
  y: number
  r: number
  a: number
  warm: boolean
}

export interface FundusGeometry {
  eye: Eye
  /** Optic nerve head centre. */
  disc: Vec
  discRx: number
  discRy: number
  /** Cup-to-disc ratio. Elevated here — this is a glaucoma study. */
  cupRatio: number
  /** Neuroretinal rim thickness by clock position, 0..1. Thin inferiorly. */
  rimProfile: number[]
  fovea: Vec
  /** Foveal avascular zone radius. */
  fazR: number
  maculaR: number
  segments: Segment[]
  /**
   * Segments bucketed by the y range they span. The scan line rebuilds the
   * B-scan on every animation frame and needs to know which vessels it crosses;
   * without this it would walk all ~9000 segments 60 times a second.
   */
  yIndex: number[][]
  mottle: Mottle[]
  /** RNFL wedge defect — a real, visible glaucoma sign. */
  wedge: { angle: number; spread: number; length: number }
  /** Drance haemorrhage at the disc margin. */
  hemorrhage: { x: number; y: number; angle: number; len: number }
}

const STEP = 0.006
/**
 * Vessels terminate below this calibre. Set too low, the tree keeps branching
 * into a coral thicket that covers the retina; real vasculature occupies more
 * like a tenth of the field, and the arcades have to stay legible through it.
 */
const MIN_WIDTH = 0.0016
const MAX_SEGMENTS = 9000
const MAX_DEPTH = 5

function angleDiff(a: number, b: number): number {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b))
}

function dist(a: Vec, b: Vec): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

interface GrowCtx {
  rng: () => number
  fovea: Vec
  fazR: number
  center: Vec
  fieldR: number
  out: Segment[]
}

/**
 * Steering shared by guided and free growth: wander a little, refuse to enter
 * the foveal avascular zone, and drift back toward the field if we stray out.
 */
function steer(ctx: GrowCtx, pos: Vec, angle: number, wander: number): number {
  let a = angle + snoise(ctx.rng) * wander

  // Foveal avascular zone repulsion. Real vasculature stops short of the fovea;
  // without this the arcades march straight through the macula and the whole
  // image stops reading as a retina.
  const dF = dist(pos, ctx.fovea)
  const guard = ctx.fazR * 2.1
  if (dF < guard) {
    const away = Math.atan2(pos.y - ctx.fovea.y, pos.x - ctx.fovea.x)
    const push = (1 - dF / guard) ** 2 * 0.55
    a += angleDiff(away, a) * push
  }

  // Soft containment at the edge of the imaged field.
  const dC = dist(pos, ctx.center)
  if (dC > ctx.fieldR * 0.88) {
    const inward = Math.atan2(ctx.center.y - pos.y, ctx.center.x - pos.x)
    a += angleDiff(inward, a) * 0.09
  }

  return a
}

/** Free-growing tributary. Bifurcates, tapers, dies when too thin. */
function growFree(
  ctx: GrowCtx,
  start: Vec,
  angle0: number,
  width0: number,
  depth: number,
  vein: boolean,
  life: number,
): void {
  if (ctx.out.length > MAX_SEGMENTS || width0 < MIN_WIDTH || depth > MAX_DEPTH) return

  let pos = { ...start }
  let angle = angle0
  let width = width0
  let steps = life

  while (steps-- > 0 && width > MIN_WIDTH && ctx.out.length < MAX_SEGMENTS) {
    if (dist(pos, ctx.fovea) < ctx.fazR * 0.95) return
    if (dist(pos, ctx.center) > ctx.fieldR * 0.99) return

    angle = steer(ctx, pos, angle, 0.16)
    const next = { x: pos.x + Math.cos(angle) * STEP, y: pos.y + Math.sin(angle) * STEP }
    const nw = width * 0.9785

    ctx.out.push({ x1: pos.x, y1: pos.y, x2: next.x, y2: next.y, w1: width, w2: nw, vein, depth })
    pos = next
    width = nw

    // Bifurcation. Murray's law says a parent splits into children whose radii
    // cube-sum to the parent's; we approximate it so branches thin believably
    // instead of every twig staying the same weight.
    if (ctx.rng() < 0.045 && depth < MAX_DEPTH) {
      const split = 0.34 + ctx.rng() * 0.42
      const ratio = 0.62 + ctx.rng() * 0.16
      growFree(ctx, pos, angle + split, width * (1 - ratio) ** (1 / 3) * 1.2, depth + 1, vein, life * 0.55)
      width *= ratio ** (1 / 3) * 1.05
      angle -= split * 0.34
    }
  }
}

/**
 * Push a trunk's origin out of the disc centre along its own heading.
 *
 * The four arcades all nominally start at the nerve head. Launched from one
 * literal point they cross each other there and read as an X drawn over the
 * disc. In a real eye the central vessels surface within the cup and fan out,
 * so each trunk begins a little way along its own direction instead.
 */
function launchFromCup(pts: Vec[], radius: number): Vec[] {
  const a = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x)
  const start = { x: pts[0].x + Math.cos(a) * radius, y: pts[0].y + Math.sin(a) * radius }
  return [start, ...pts.slice(1)]
}

/** Offset a path perpendicular to its own tangent — used to pair artery with vein. */
function offsetPath(pts: Vec[], d: number): Vec[] {
  return pts.map((p, i) => {
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    const a = Math.atan2(next.y - prev.y, next.x - prev.x)
    return { x: p.x + Math.cos(a + Math.PI / 2) * d, y: p.y + Math.sin(a + Math.PI / 2) * d }
  })
}

/**
 * Trunk growth guided by waypoints. The arcades have a characteristic shape
 * that free growth will not discover on its own, so we steer the trunk along a
 * path while still letting it wander and throw off tributaries.
 */
function growTrunk(ctx: GrowCtx, path: Vec[], width0: number, vein: boolean): void {
  let pos = { ...path[0] }
  let angle = Math.atan2(path[1].y - path[0].y, path[1].x - path[0].x)
  let width = width0

  for (let i = 1; i < path.length; i++) {
    const target = path[i]
    let guard = 0
    while (dist(pos, target) > STEP * 1.6 && guard++ < 320 && ctx.out.length < MAX_SEGMENTS) {
      const desired = Math.atan2(target.y - pos.y, target.x - pos.x)
      angle += angleDiff(desired, angle) * 0.14
      angle = steer(ctx, pos, angle, 0.055)

      const next = { x: pos.x + Math.cos(angle) * STEP, y: pos.y + Math.sin(angle) * STEP }
      const nw = width * 0.9945

      ctx.out.push({ x1: pos.x, y1: pos.y, x2: next.x, y2: next.y, w1: width, w2: nw, vein, depth: 0 })
      pos = next
      width = nw

      // Tributaries leave the arcade at a wide angle and head for the periphery.
      // Frequent enough to populate the field, short enough that the arcade
      // stays the thing you see first.
      if (ctx.rng() < 0.075) {
        const side = ctx.rng() < 0.5 ? 1 : -1
        const off = (0.55 + ctx.rng() * 0.6) * side
        growFree(ctx, pos, angle + off, width * (0.36 + ctx.rng() * 0.18), 1, vein, 60)
      }
    }
  }

  // Let the trunk run out into the periphery rather than stopping dead.
  growFree(ctx, pos, angle, width * 0.9, 1, vein, 58)
}

/** Mirror a normalised x coordinate for the left eye. */
function mirrorX(pts: Vec[]): Vec[] {
  return pts.map((p) => ({ x: 1 - p.x, y: p.y }))
}

/**
 * Bucket segments by the y band they occupy, so a horizontal scan line can find
 * the vessels it crosses in roughly constant time instead of scanning all of
 * them. A segment spanning several buckets is listed in each.
 */
function buildYIndex(segs: Segment[], buckets: number): number[][] {
  const idx: number[][] = Array.from({ length: buckets }, () => [])
  segs.forEach((s, i) => {
    const lo = clamp(Math.floor(Math.min(s.y1, s.y2) * buckets), 0, buckets - 1)
    const hi = clamp(Math.floor(Math.max(s.y1, s.y2) * buckets), 0, buckets - 1)
    for (let b = lo; b <= hi; b++) idx[b].push(i)
  })
  return idx
}

const cache = new Map<string, FundusGeometry>()

/**
 * Memoised fundus. Growing an eye costs a few thousand segments plus a spatial
 * index, and both the hero and the viewer want the same one — this keeps it to
 * a single build per eye for the life of the page.
 */
export function getFundus(eye: Eye, seed = 4471): FundusGeometry {
  const key = `${eye}:${seed}`
  let geo = cache.get(key)
  if (!geo) {
    geo = buildFundus(eye, seed)
    cache.set(key, geo)
  }
  return geo
}

export function buildFundus(eye: Eye, seed = 4471): FundusGeometry {
  const rng = mulberry32(seed)

  // OD geometry. The disc is nasal to the fovea; for a right eye in standard
  // orientation nasal falls to the right of frame.
  //
  // The offset is the textbook one: the fovea sits roughly 2 disc diameters
  // temporal and a quarter of a disc diameter inferior to the disc centre. With
  // a disc 0.132 wide that puts it ~0.26 temporal and ~0.035 down — worth
  // getting right, since the relationship between these two landmarks is the
  // first thing anyone who reads fundus images will check.
  const discOD: Vec = { x: 0.727, y: 0.468 }
  const foveaOD: Vec = { x: 0.437, y: 0.506 }

  const disc = eye === 'OD' ? discOD : { x: 1 - discOD.x, y: discOD.y }
  const fovea = eye === 'OD' ? foveaOD : { x: 1 - foveaOD.x, y: foveaOD.y }

  const center: Vec = { x: 0.5, y: 0.5 }
  const fieldR = 0.5
  const discRx = 0.058
  const discRy = 0.066
  /**
   * Foveal avascular zone radius. A real FAZ is ~0.6 mm across on a ~13 mm
   * field, so ~0.023 here. Sized generously it widens the foveal pit well past
   * where the retina should have recovered parafoveal thickness, and the
   * central-subfield reading comes out below the normal floor.
   */
  const fazR = 0.024
  const maculaR = 0.115

  const ctx: GrowCtx = { rng, fovea, fazR, center, fieldR, out: [] }

  // Arcades, defined for OD and mirrored for OS. Temporal arcades bow around
  // the macula — that bow is the single most recognisable feature of a fundus.
  // Waypoints are written for OD and mirrored for OS. They start at the disc
  // centre; launchFromCup pushes each trunk out of the nerve head before growth.
  const superiorTemporal: Vec[] = [
    { x: 0.727, y: 0.468 },
    { x: 0.645, y: 0.352 },
    { x: 0.518, y: 0.283 },
    { x: 0.368, y: 0.298 },
    { x: 0.192, y: 0.352 },
    { x: 0.062, y: 0.425 },
  ]
  const inferiorTemporal: Vec[] = [
    { x: 0.727, y: 0.468 },
    { x: 0.645, y: 0.602 },
    { x: 0.518, y: 0.706 },
    { x: 0.358, y: 0.737 },
    { x: 0.188, y: 0.702 },
    { x: 0.058, y: 0.632 },
  ]
  const superiorNasal: Vec[] = [
    { x: 0.727, y: 0.468 },
    { x: 0.818, y: 0.358 },
    { x: 0.888, y: 0.232 },
    { x: 0.932, y: 0.108 },
  ]
  const inferiorNasal: Vec[] = [
    { x: 0.727, y: 0.468 },
    { x: 0.818, y: 0.586 },
    { x: 0.888, y: 0.722 },
    { x: 0.928, y: 0.868 },
  ]

  const arcades = [superiorTemporal, inferiorTemporal, superiorNasal, inferiorNasal].map((p) =>
    eye === 'OD' ? p : mirrorX(p),
  )

  // Veins first (they render underneath), then arteries paired alongside.
  // Retinal arteries and veins really do travel together in pairs.
  //
  // Calibre is anchored to anatomy rather than taste: a main retinal vein is
  // ~150 µm at the disc against a ~13 mm imaged field, which is a bit over 1%
  // of frame. Arteries run visibly narrower than their paired vein.
  for (const path of arcades) {
    growTrunk(ctx, launchFromCup(offsetPath(path, 0.011), discRx * 0.42), 0.0086, true)
  }
  for (const path of arcades) {
    growTrunk(ctx, launchFromCup(offsetPath(path, -0.01), discRx * 0.34), 0.0064, false)
  }

  // Choroidal mottling — the soft irregular ground texture under the retina.
  const mottle: Mottle[] = []
  for (let i = 0; i < 190; i++) {
    const a = rng() * Math.PI * 2
    const r = Math.sqrt(rng()) * fieldR * 0.98
    mottle.push({
      x: 0.5 + Math.cos(a) * r,
      y: 0.5 + Math.sin(a) * r,
      r: 0.02 + rng() * 0.075,
      a: 0.03 + rng() * 0.05,
      warm: rng() < 0.55,
    })
  }

  // Rim thickness by clock hour. ISNT rule: a healthy rim is thickest
  // Inferior, then Superior, Nasal, Temporal. This eye violates it inferiorly,
  // which is the finding the model reports.
  const rimProfile: number[] = []
  for (let i = 0; i < 12; i++) {
    const clock = (i / 12) * Math.PI * 2
    const inferiority = Math.max(0, Math.sin(clock)) // +y is down = inferior
    rimProfile.push(clamp(1 - inferiority * 0.62 + snoise(rng) * 0.05, 0.22, 1))
  }

  // Inferotemporal RNFL wedge, pointing away from the disc toward the macula.
  // For OD temporal is leftward, so the wedge runs down-and-left (~138°); for
  // OS temporal is rightward, mirroring it to ~42°.
  const wedge = {
    angle: eye === 'OD' ? 2.42 : Math.PI - 2.42,
    spread: 0.3,
    length: 0.29,
  }

  // Drance haemorrhage, sitting on the inferotemporal disc margin.
  const hAngle = eye === 'OD' ? 2.05 : Math.PI - 2.05
  const hemorrhage = {
    x: disc.x + Math.cos(hAngle) * discRx * 1.02,
    y: disc.y + Math.sin(hAngle) * discRy * 1.02,
    angle: hAngle,
    len: 0.036,
  }

  return {
    eye,
    disc,
    discRx,
    discRy,
    cupRatio: 0.62,
    rimProfile,
    fovea,
    fazR,
    maculaR,
    segments: ctx.out,
    yIndex: buildYIndex(ctx.out, 256),
    mottle,
    wedge,
    hemorrhage,
  }
}
