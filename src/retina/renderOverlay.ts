import type { FundusGeometry } from './fundus'
import type { Finding, Severity } from '@/data/findings'

/**
 * Fundus annotation layer: scan line, finding rings, leader lines.
 *
 * Deliberately geometry-only. The text labels are real DOM nodes positioned
 * over this canvas rather than ctx.fillText — which keeps them crisp at every
 * DPR, focusable, selectable, and legible to a screen reader. Canvas text would
 * have been fewer lines and strictly worse.
 *
 * This layer is cheap by design so it can redraw on every pointer move without
 * touching the ~9000-segment vasculature underneath.
 */

export interface OverlayColors {
  data: string
  alert: string
  warn: string
  ok: string
  muted: string
  text: string
}

export function severityColor(sev: Severity, c: OverlayColors): string {
  switch (sev) {
    case 'high':
      return c.alert
    case 'moderate':
      return c.warn
    case 'low':
      return c.muted
    case 'normal':
      return c.ok
  }
}

export interface OverlayState {
  scanY: number
  findings: Finding[]
  active: string | null
  hovered: string | null
  showFindings: boolean
  colors: OverlayColors
}

export function renderFundusOverlay(
  ctx: CanvasRenderingContext2D,
  geo: FundusGeometry,
  size: number,
  state: OverlayState,
): void {
  const S = size
  ctx.clearRect(0, 0, S, S)

  if (state.showFindings) {
    for (const f of state.findings) {
      const isActive = state.active === f.id
      const isHover = state.hovered === f.id
      drawFindingRing(ctx, f, S, state.colors, isActive, isHover)
    }
  }

  drawScanLine(ctx, geo, S, state)
}

function drawFindingRing(
  ctx: CanvasRenderingContext2D,
  f: Finding,
  S: number,
  colors: OverlayColors,
  active: boolean,
  hovered: boolean,
): void {
  const x = f.x * S
  const y = f.y * S
  const r = f.r * S
  const col = severityColor(f.severity, colors)
  const emphasis = active || hovered

  ctx.save()

  // Wash inside the ring, only when the finding has focus. Keeping the resting
  // state to a hairline is what stops six findings reading as clutter.
  if (emphasis) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r)
    g.addColorStop(0, withAlpha(col, 0.02))
    g.addColorStop(1, withAlpha(col, 0.16))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Low-confidence findings are drawn dashed. The ring itself tells you how
  // much the model is willing to commit.
  ctx.setLineDash(f.confidence < 0.85 ? [3, 4] : [])
  ctx.strokeStyle = emphasis ? col : withAlpha(col, 0.55)
  ctx.lineWidth = emphasis ? 1.75 : 1
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  // Corner ticks — an instrument's way of saying "measured here".
  if (emphasis) {
    ctx.strokeStyle = col
    ctx.lineWidth = 1.25
    const t = r * 0.26
    for (const a of [0.25, 0.75, 1.25, 1.75]) {
      const ang = a * Math.PI
      const ox = x + Math.cos(ang) * r
      const oy = y + Math.sin(ang) * r
      ctx.beginPath()
      ctx.moveTo(ox - Math.cos(ang) * t, oy - Math.sin(ang) * t)
      ctx.lineTo(ox + Math.cos(ang) * t * 0.5, oy + Math.sin(ang) * t * 0.5)
      ctx.stroke()
    }
  }

  ctx.restore()
}

function drawScanLine(ctx: CanvasRenderingContext2D, geo: FundusGeometry, S: number, state: OverlayState): void {
  const y = state.scanY * S
  const c = state.colors.data

  ctx.save()

  // Clip the line to the imaged field so it never runs across bare housing.
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2)
  ctx.clip()

  // A soft bloom under the line — the only glow in this design, and it earns
  // its place by reading as the instrument's own beam.
  const g = ctx.createLinearGradient(0, y - S * 0.03, 0, y + S * 0.03)
  g.addColorStop(0, withAlpha(c, 0))
  g.addColorStop(0.5, withAlpha(c, 0.14))
  g.addColorStop(1, withAlpha(c, 0))
  ctx.fillStyle = g
  ctx.fillRect(0, y - S * 0.03, S, S * 0.06)

  ctx.strokeStyle = c
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, y)
  ctx.lineTo(S, y)
  ctx.stroke()

  // Mark where the line crosses the two landmarks that matter.
  for (const [lx, ly, rr] of [
    [geo.disc.x, geo.disc.y, geo.discRx],
    [geo.fovea.x, geo.fovea.y, geo.fazR],
  ] as const) {
    if (Math.abs(state.scanY - ly) < rr) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(lx * S, y, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()

  // Edge ticks, drawn outside the clip so they sit on the housing.
  ctx.save()
  ctx.strokeStyle = c
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(0, y)
  ctx.lineTo(S * 0.035, y)
  ctx.moveTo(S, y)
  ctx.lineTo(S * (1 - 0.035), y)
  ctx.stroke()

  // Caret pointing at the slice.
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.moveTo(0, y - 4)
  ctx.lineTo(6, y)
  ctx.lineTo(0, y + 4)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function withAlpha(color: string, a: number): string {
  if (color.startsWith('rgba')) return color.replace(/[\d.]+\)$/, `${a})`)
  if (color.startsWith('rgb')) return color.replace('rgb(', 'rgba(').replace(')', `, ${a})`)
  const h = color.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : h
  const n = parseInt(full, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}
