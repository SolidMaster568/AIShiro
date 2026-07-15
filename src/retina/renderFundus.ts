import { fundus as C } from '@/theme/tokens'
import type { FundusGeometry } from './fundus'
import { mulberry32 } from './rng'

/**
 * Draws the base fundus: ground, choroidal mottle, nerve fibre striations and
 * their wedge defect, the optic nerve head with its cup, the vasculature, and
 * a haemorrhage at the disc margin.
 *
 * Layer order follows the eye's own histology from the choroid up, which is
 * why the vessels land on top of the disc rather than behind it — the central
 * retinal vessels really do run across the nerve head's surface.
 *
 * This is the expensive pass. It is deliberately kept free of any interactive
 * state so it renders once per (eye, size) and never on hover.
 */
export function renderFundus(ctx: CanvasRenderingContext2D, geo: FundusGeometry, size: number): void {
  const S = size
  const px = (n: number) => n * S
  const cx = px(0.5)
  const cy = px(0.5)
  const R = px(0.5)

  ctx.clearRect(0, 0, S, S)
  ctx.save()

  // The imaged field is the circle the camera sees through the pupil.
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.clip()

  drawGround(ctx, geo, S)
  drawMottle(ctx, geo, S)
  drawStriations(ctx, geo, S)
  drawWedge(ctx, geo, S)
  drawMacula(ctx, geo, S)
  drawDisc(ctx, geo, S)
  drawVessels(ctx, geo, S)
  drawHemorrhage(ctx, geo, S)
  drawVignette(ctx, S)

  ctx.restore()
}

function drawGround(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  // The retina is lit brightest around the nerve head and falls off toward the
  // periphery, so the gradient is centred between the disc and the pole rather
  // than on the frame.
  const gx = (0.5 + geo.disc.x) / 2
  const gy = (0.5 + geo.disc.y) / 2
  const g = ctx.createRadialGradient(gx * S, gy * S, S * 0.02, S * 0.5, S * 0.5, S * 0.54)
  g.addColorStop(0, C.groundInner)
  g.addColorStop(0.38, C.groundMid)
  g.addColorStop(0.78, C.groundOuter)
  g.addColorStop(1, C.groundEdge)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
}

function drawMottle(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  for (const m of geo.mottle) {
    const g = ctx.createRadialGradient(m.x * S, m.y * S, 0, m.x * S, m.y * S, m.r * S)
    const col = m.warm ? '255, 176, 96' : '96, 28, 8'
    g.addColorStop(0, `rgba(${col}, ${m.a})`)
    g.addColorStop(1, `rgba(${col}, 0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(m.x * S, m.y * S, m.r * S, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/**
 * Retinal nerve fibre striations. They sweep out of the disc and arc around the
 * macula, following the same course the axons take toward the nerve head. Kept
 * near-invisible individually — they read as texture, not as lines.
 */
function drawStriations(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  const rng = mulberry32(9133)
  ctx.save()
  ctx.lineCap = 'round'

  for (let i = 0; i < 260; i++) {
    const a0 = rng() * Math.PI * 2
    const r0 = geo.discRx * (1.05 + rng() * 0.5)
    const x0 = geo.disc.x + Math.cos(a0) * r0
    const y0 = geo.disc.y + Math.sin(a0) * r0

    // Curl the fibre away from the disc, bending around the macula. The bend is
    // heavy on purpose: drawn straight, 260 of these read as a starburst rather
    // than as nerve fibre, and the disc looks like it is emitting light.
    const len = 0.07 + rng() * 0.2
    const bend = (geo.eye === 'OD' ? 1 : -1) * (Math.sin(a0) > 0 ? 1 : -1) * (0.7 + rng() * 0.7)
    const x1 = x0 + Math.cos(a0 + bend * 0.42) * len
    const y1 = y0 + Math.sin(a0 + bend * 0.42) * len
    const mx = x0 + Math.cos(a0 + bend * 0.16) * len * 0.55
    const my = y0 + Math.sin(a0 + bend * 0.16) * len * 0.55

    ctx.strokeStyle = `rgba(255, 214, 150, ${0.007 + rng() * 0.016})`
    ctx.lineWidth = (0.0014 + rng() * 0.0022) * S
    ctx.beginPath()
    ctx.moveTo(x0 * S, y0 * S)
    ctx.quadraticCurveTo(mx * S, my * S, x1 * S, y1 * S)
    ctx.stroke()
  }
  ctx.restore()
}

/**
 * RNFL wedge defect — a dark, fan-shaped gap where nerve fibre has been lost.
 * In a real eye this is one of the earliest visible signs of glaucoma, which is
 * why the model flags it and why it is worth drawing properly.
 */
function drawWedge(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  const { angle, spread, length } = geo.wedge
  ctx.save()
  ctx.filter = `blur(${S * 0.012}px)`

  const g = ctx.createRadialGradient(
    geo.disc.x * S,
    geo.disc.y * S,
    geo.discRx * S,
    geo.disc.x * S,
    geo.disc.y * S,
    (geo.discRx + length) * S,
  )
  g.addColorStop(0, 'rgba(40, 12, 4, 0.42)')
  g.addColorStop(0.55, 'rgba(48, 16, 5, 0.3)')
  g.addColorStop(1, 'rgba(60, 22, 8, 0)')

  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(geo.disc.x * S, geo.disc.y * S)
  ctx.arc(geo.disc.x * S, geo.disc.y * S, (geo.discRx + length) * S, angle - spread, angle + spread)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawMacula(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  // Macular pigment absorbs short wavelengths, so the pole reads darker and
  // warmer than its surround, deepening to the foveal centre.
  const g = ctx.createRadialGradient(
    geo.fovea.x * S,
    geo.fovea.y * S,
    0,
    geo.fovea.x * S,
    geo.fovea.y * S,
    geo.maculaR * S,
  )
  g.addColorStop(0, 'rgba(70, 22, 6, 0.82)')
  g.addColorStop(0.34, 'rgba(96, 36, 12, 0.5)')
  g.addColorStop(1, 'rgba(120, 50, 18, 0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(geo.fovea.x * S, geo.fovea.y * S, geo.maculaR * S, 0, Math.PI * 2)
  ctx.fill()

  // Foveal reflex — the pinpoint specular glint off the foveal pit.
  const fg = ctx.createRadialGradient(
    geo.fovea.x * S,
    geo.fovea.y * S,
    0,
    geo.fovea.x * S,
    geo.fovea.y * S,
    geo.fazR * 0.42 * S,
  )
  fg.addColorStop(0, 'rgba(255, 206, 150, 0.20)')
  fg.addColorStop(1, 'rgba(255, 206, 150, 0)')
  ctx.fillStyle = fg
  ctx.beginPath()
  ctx.arc(geo.fovea.x * S, geo.fovea.y * S, geo.fazR * 0.42 * S, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * Optic nerve head. Rim first, then the cup inset by the cup-to-disc ratio and
 * modulated by the rim profile, so the inferior thinning is actually visible in
 * the pixels rather than only asserted in the readout.
 */
function drawDisc(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  const dx = geo.disc.x * S
  const dy = geo.disc.y * S
  const rx = geo.discRx * S
  const ry = geo.discRy * S

  // Peripapillary atrophy — a pale crescent of exposed sclera at the disc
  // margin. Kept tight and dim: as a broad bright halo it stops reading as
  // atrophy and starts reading as the disc glowing.
  const pa = ctx.createRadialGradient(dx, dy, rx * 0.98, dx, dy, rx * 1.28)
  pa.addColorStop(0, 'rgba(206, 168, 116, 0.3)')
  pa.addColorStop(1, 'rgba(206, 168, 116, 0)')
  ctx.fillStyle = pa
  ctx.beginPath()
  ctx.ellipse(dx, dy, rx * 1.28, ry * 1.28, 0, 0, Math.PI * 2)
  ctx.fill()

  // Neuroretinal rim.
  const rim = ctx.createRadialGradient(dx - rx * 0.2, dy - ry * 0.2, 0, dx, dy, rx * 1.05)
  rim.addColorStop(0, C.disc)
  rim.addColorStop(0.72, C.discRim)
  rim.addColorStop(1, '#B8925A')
  ctx.fillStyle = rim
  ctx.beginPath()
  ctx.ellipse(dx, dy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()

  // Cup, shaped by the per-clock-hour rim profile. Where rim is thin the cup
  // reaches closer to the disc margin — that is what "notching" looks like.
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const clock = ((a / (Math.PI * 2)) * 12) % 12
    const lo = geo.rimProfile[Math.floor(clock) % 12]
    const hi = geo.rimProfile[(Math.floor(clock) + 1) % 12]
    const rimT = lo + (hi - lo) * (clock % 1)
    // Thin rim (rimT → 0) lets the cup expand toward the margin.
    const k = geo.cupRatio * (1 + (1 - rimT) * 0.42)
    const x = dx + Math.cos(a) * rx * Math.min(k, 0.95)
    const y = dy + Math.sin(a) * ry * Math.min(k, 0.95)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()

  const cup = ctx.createRadialGradient(dx, dy - ry * 0.1, 0, dx, dy, rx * geo.cupRatio * 1.2)
  cup.addColorStop(0, C.cup)
  cup.addColorStop(0.7, '#F0E2C0')
  cup.addColorStop(1, '#DCC59A')
  ctx.fillStyle = cup
  ctx.fill()

  // Lamina cribrosa dots at the cup floor.
  const rng = mulberry32(2201)
  ctx.fillStyle = 'rgba(150, 120, 74, 0.34)'
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2
    const r = Math.sqrt(rng()) * rx * geo.cupRatio * 0.72
    ctx.beginPath()
    ctx.arc(dx + Math.cos(a) * r, dy + Math.sin(a) * r * (ry / rx), S * 0.0022, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawVessels(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Veins first: they sit deeper in the image and arteries cross over them.
  for (const pass of [true, false]) {
    for (const s of geo.segments) {
      if (s.vein !== pass) continue
      const w = ((s.w1 + s.w2) / 2) * S
      if (w < 0.35) continue
      ctx.strokeStyle = s.vein ? C.vein : C.artery
      ctx.lineWidth = w
      ctx.beginPath()
      ctx.moveTo(s.x1 * S, s.y1 * S)
      ctx.lineTo(s.x2 * S, s.y2 * S)
      ctx.stroke()
    }
  }

  // Central light reflex: the specular stripe running down a larger artery.
  // A small detail, but its absence is what makes drawn vessels look flat.
  // Restricted to genuinely large calibre — applied broadly it turns the whole
  // tree pink and reads as illustration.
  ctx.strokeStyle = 'rgba(255, 168, 130, 0.2)'
  for (const s of geo.segments) {
    if (s.vein) continue
    const w = ((s.w1 + s.w2) / 2) * S
    if (w < 3.2) continue
    ctx.lineWidth = w * 0.26
    ctx.beginPath()
    ctx.moveTo(s.x1 * S, s.y1 * S)
    ctx.lineTo(s.x2 * S, s.y2 * S)
    ctx.stroke()
  }
  ctx.restore()
}

/** Drance haemorrhage: a splinter of blood tracking along the nerve fibres. */
function drawHemorrhage(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number): void {
  const { x, y, angle, len } = geo.hemorrhage
  const rng = mulberry32(771)
  ctx.save()
  ctx.filter = `blur(${S * 0.002}px)`
  ctx.lineCap = 'round'
  // Flame shape: several splinters fanned along the fibre direction.
  for (let i = 0; i < 7; i++) {
    const a = angle + (rng() - 0.5) * 0.5
    const l = len * (0.5 + rng() * 0.6)
    ctx.strokeStyle = `rgba(122, 12, 10, ${0.5 + rng() * 0.42})`
    ctx.lineWidth = S * (0.0016 + rng() * 0.0028)
    ctx.beginPath()
    ctx.moveTo(x * S, y * S)
    ctx.lineTo((x + Math.cos(a) * l) * S, (y + Math.sin(a) * l) * S)
    ctx.stroke()
  }
  ctx.restore()
}

function drawVignette(ctx: CanvasRenderingContext2D, S: number): void {
  // Only the outermost band falls off. A heavy vignette crushes the peripheral
  // vasculature into the frame and loses the arcades' full sweep.
  const g = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.34, S * 0.5, S * 0.5, S * 0.5)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(0.88, 'rgba(20, 6, 2, 0.2)')
  g.addColorStop(1, 'rgba(8, 2, 0, 0.62)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
}
