import { dbToGray, type VisualField } from './visualField'

/** Field extent in degrees, either side of fixation. 24-2 reaches 27° nasally. */
export const FIELD_EXTENT = 30

/**
 * Renders the interpolated grayscale plot — the map an HFA prints beside the
 * numeric grid. Dark is insensitive.
 *
 * Interpolated at low resolution and scaled up with smoothing, rather than
 * evaluated per pixel: the underlying data is 54 sparse points, so a
 * high-resolution inverse-distance pass computes precision the measurement
 * never had, at ~40× the cost.
 */
export function renderFieldGrayscale(
  ctx: CanvasRenderingContext2D,
  field: VisualField,
  size: number,
): void {
  const LOW = 76
  const tile = document.createElement('canvas')
  tile.width = LOW
  tile.height = LOW
  const tctx = tile.getContext('2d')!
  const img = tctx.createImageData(LOW, LOW)

  for (let py = 0; py < LOW; py++) {
    for (let px = 0; px < LOW; px++) {
      // Pixel → degrees. +y is up in field space, down in canvas space.
      const dx = (px / (LOW - 1)) * 2 * FIELD_EXTENT - FIELD_EXTENT
      const dy = FIELD_EXTENT - (py / (LOW - 1)) * 2 * FIELD_EXTENT

      let num = 0
      let den = 0
      for (const p of field.points) {
        const d2 = (p.x - dx) ** 2 + (p.y - dy) ** 2
        if (d2 < 0.01) {
          num = p.db
          den = 1
          break
        }
        // Inverse square weighting, tapered so distant points stop contributing.
        const w = 1 / (d2 * d2)
        num += p.db * w
        den += w
      }

      const db = den > 0 ? num / den : 0
      const g = Math.round(dbToGray(db) * 255)

      const i = (py * LOW + px) * 4
      img.data[i] = g
      img.data[i + 1] = g
      img.data[i + 2] = g
      img.data[i + 3] = 255
    }
  }

  tctx.putImageData(img, 0, 0)

  ctx.clearRect(0, 0, size, size)
  ctx.save()
  // Clip to the tested area — the field is round, and the corners of the grid
  // were never measured.
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  ctx.clip()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(tile, 0, 0, size, size)
  ctx.restore()
}

/** Degrees → canvas px, for overlaying the numeric grid on the plot. */
export function degToPx(deg: number, size: number, axis: 'x' | 'y'): number {
  const t = (deg + FIELD_EXTENT) / (FIELD_EXTENT * 2)
  return axis === 'x' ? t * size : (1 - t) * size
}
