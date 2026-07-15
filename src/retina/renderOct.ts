import { oct as C } from '@/theme/tokens'
import { mulberry32 } from './rng'
import { LAYERS, type OctScan } from './oct'

/**
 * Draws an OCT B-scan. Two passes, split so the raw/analysed toggle is a pure
 * redraw of the overlay rather than a rebuild of the tissue.
 */

let speckleTile: HTMLCanvasElement | null = null

/**
 * OCT images are grainy because of speckle — coherent interference in the
 * beam, not sensor noise. It is the single most identifiable characteristic of
 * the modality; a clean gradient version of this image would read instantly as
 * an illustration, so the grain is doing real work.
 */
function getSpeckle(): HTMLCanvasElement {
  if (speckleTile) return speckleTile
  const t = document.createElement('canvas')
  t.width = 220
  t.height = 220
  const c = t.getContext('2d')!
  const img = c.createImageData(220, 220)
  const rng = mulberry32(5309)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + (rng() - 0.5) * 190
    img.data[i] = v
    img.data[i + 1] = v
    img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  c.putImageData(img, 0, 0)
  speckleTile = t
  return t
}

export function renderOct(ctx: CanvasRenderingContext2D, scan: OctScan, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)

  const sx = (s: number) => (s / (scan.samples - 1)) * w
  const dy = (d: number) => d * h

  // Vitreous / void.
  ctx.fillStyle = C.void
  ctx.fillRect(0, 0, w, h)
  const vit = ctx.createLinearGradient(0, 0, 0, h)
  vit.addColorStop(0, C.vitreous)
  vit.addColorStop(1, C.void)
  ctx.fillStyle = vit
  ctx.fillRect(0, 0, w, h)

  // Tissue bands.
  for (let i = 0; i < LAYERS.length; i++) {
    const top = scan.boundaries[i]
    const bot = scan.boundaries[i + 1]
    const key = LAYERS[i].key

    ctx.beginPath()
    ctx.moveTo(sx(0), dy(top[0]))
    for (let s = 1; s < scan.samples; s++) ctx.lineTo(sx(s), dy(top[s]))
    for (let s = scan.samples - 1; s >= 0; s--) ctx.lineTo(sx(s), dy(bot[s]))
    ctx.closePath()

    ctx.fillStyle = C[key.toLowerCase() as keyof typeof C] ?? C.onl
    ctx.fill()
  }

  // Speckle, multiplied over the tissue only.
  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = 0.5
  const pat = ctx.createPattern(getSpeckle(), 'repeat')!
  ctx.fillStyle = pat
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // Vessel shadows. A vessel absorbs the probe beam, so everything deep to it
  // goes dark — the columns line up exactly with the vessels the scan line
  // crosses on the fundus.
  for (const sh of scan.shadows) {
    const cxp = sh.x * w
    const halfW = Math.max(1.4, sh.w * w)

    // Find the ILM at this x so the shadow starts at the right depth.
    const si = Math.round(sh.x * (scan.samples - 1))
    const ilm = scan.boundaries[0][Math.max(0, Math.min(scan.samples - 1, si))]

    const g = ctx.createLinearGradient(cxp - halfW, 0, cxp + halfW, 0)
    g.addColorStop(0, 'rgba(4,4,6,0)')
    g.addColorStop(0.5, `rgba(4,4,6,${sh.strength})`)
    g.addColorStop(1, 'rgba(4,4,6,0)')
    ctx.fillStyle = g
    ctx.fillRect(cxp - halfW, dy(ilm), halfW * 2, h - dy(ilm))

    // The vessel lumen itself, sitting in the inner retina.
    ctx.fillStyle = sh.vein ? 'rgba(30,26,24,0.9)' : 'rgba(44,38,34,0.86)'
    ctx.beginPath()
    ctx.ellipse(cxp, dy(ilm) + halfW * 0.9, halfW * 0.72, halfW * 0.8, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Hyper-reflective bands. The ELM/EZ/RPE trio is what a clinician looks at
  // first to judge whether the photoreceptors are intact.
  drawBand(ctx, scan, 6, 'rgba(255, 246, 226, 0.5)', w, h)
  drawBand(ctx, scan, 7, 'rgba(255, 250, 236, 0.72)', w, h)
  drawBand(ctx, scan, 8, 'rgba(255, 253, 244, 0.9)', w, h)
}

/** Emphasise a single layer's upper boundary as a bright reflective line. */
function drawBand(
  ctx: CanvasRenderingContext2D,
  scan: OctScan,
  layerIdx: number,
  color: string,
  w: number,
  h: number,
): void {
  const top = scan.boundaries[layerIdx]
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(1, h * 0.006)
  ctx.beginPath()
  for (let s = 0; s < scan.samples; s++) {
    // Suppress inside the nerve head, where these layers do not exist.
    if (scan.discMask[s] > 0.55) {
      ctx.stroke()
      ctx.beginPath()
      continue
    }
    const x = (s / (scan.samples - 1)) * w
    const y = top[s] * h
    if (s === 0 || scan.discMask[s - 1] > 0.55) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()
}

export interface OctOverlayColors {
  data: string
  alert: string
  text: string
}

/**
 * The analysed pass: machine-drawn segmentation. Everything here is teal
 * because teal means "the model said this" — the raw tissue never uses it, so
 * a clinician can always separate observation from inference.
 */
export function renderOctOverlay(
  ctx: CanvasRenderingContext2D,
  scan: OctScan,
  w: number,
  h: number,
  colors: OctOverlayColors,
  /** Minimum deficit before the RNFL is called abnormal at this location. */
  deficitThreshold = 0.28,
): void {
  ctx.clearRect(0, 0, w, h)

  // RNFL band fill — the layer glaucoma destroys, so it gets the emphasis.
  const top = scan.boundaries[0]
  const bot = scan.boundaries[1]
  ctx.beginPath()
  ctx.moveTo(0, top[0] * h)
  for (let s = 1; s < scan.samples; s++) ctx.lineTo((s / (scan.samples - 1)) * w, top[s] * h)
  for (let s = scan.samples - 1; s >= 0; s--) ctx.lineTo((s / (scan.samples - 1)) * w, bot[s] * h)
  ctx.closePath()
  ctx.fillStyle = hexA(colors.data, 0.22)
  ctx.fill()

  // Where the RNFL is thin *for where it is*, restate it in alert colour. This
  // is the finding, drawn on the tissue instead of asserted in a caption.
  ctx.save()
  for (let s = 0; s < scan.samples - 1; s++) {
    if (scan.discMask[s] > 0.4) continue
    if (scan.deficit[s] < deficitThreshold) continue
    const x0 = (s / (scan.samples - 1)) * w
    const x1 = ((s + 1) / (scan.samples - 1)) * w
    ctx.fillStyle = hexA(colors.alert, 0.42)
    ctx.fillRect(x0, top[s] * h, x1 - x0 + 1, (bot[s] - top[s]) * h)
  }
  ctx.restore()

  // Segmentation boundaries: ILM, RNFL floor, RPE.
  const lines: Array<{ idx: number; label: string; dash: number[] }> = [
    { idx: 0, label: 'ILM', dash: [] },
    { idx: 1, label: 'RNFL', dash: [4, 3] },
    { idx: 8, label: 'RPE', dash: [] },
  ]

  for (const line of lines) {
    const b = scan.boundaries[line.idx]
    ctx.save()
    ctx.setLineDash(line.dash)
    ctx.strokeStyle = colors.data
    ctx.lineWidth = 1.25
    ctx.beginPath()
    let pen = false
    for (let s = 0; s < scan.samples; s++) {
      if (line.idx === 8 && scan.discMask[s] > 0.55) {
        pen = false
        continue
      }
      const x = (s / (scan.samples - 1)) * w
      const y = b[s] * h
      if (!pen) {
        ctx.moveTo(x, y)
        pen = true
      } else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.restore()
  }
}

/** #RRGGBB → rgba() at a given alpha. Overlay colours come from the MUI theme. */
function hexA(hex: string, a: number): string {
  const h = hex.replace('#', '')
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16,
  )
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}
