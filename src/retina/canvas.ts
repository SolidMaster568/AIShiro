/**
 * Sizes a canvas's backing store to the device pixel ratio and returns a
 * context already scaled to CSS pixels, so every renderer can draw in plain
 * layout units and still be sharp on a retina display.
 *
 * DPR is capped at 2: a 3x backing store on the fundus means ~9x the fill cost
 * for no visible gain on a photographic image.
 */
export function setupCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const bw = Math.round(w * dpr)
  const bh = Math.round(h * dpr)

  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw
    canvas.height = bh
  }
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return ctx
}
