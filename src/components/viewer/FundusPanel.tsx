import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store'
import { scrubScanY, setActiveFinding, setHoveredFinding } from '@/store/viewerSlice'
import type { FundusGeometry } from '@/retina/fundus'
import { renderFundus } from '@/retina/renderFundus'
import { renderFundusOverlay, severityColor } from '@/retina/renderOverlay'
import { setupCanvas } from '@/retina/canvas'
import { useElementSize } from '@/hooks/useElementSize'
import type { Finding } from '@/data/findings'

interface Props {
  geo: FundusGeometry
  findings: Finding[]
}

/**
 * The fundus view.
 *
 * Two stacked canvases: the retina (expensive, redrawn only when the eye or the
 * size changes) and the annotation layer (cheap, redrawn on every pointer move).
 * Splitting them is what lets the scan line track the cursor at full frame rate
 * without re-growing the vasculature.
 *
 * The whole surface is exposed as a slider rather than a decorative image, so
 * the scan line is reachable by keyboard and announced properly. The findings
 * are real buttons layered over the canvas.
 */
export function FundusPanel({ geo, findings }: Props) {
  const theme = useTheme()
  const dispatch = useAppDispatch()
  const { scanY, activeFinding, hoveredFinding, analysis } = useAppSelector((s) => s.viewer)

  const [wrapRef, size] = useElementSize<HTMLDivElement>()
  const baseRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)

  const S = Math.floor(Math.min(size.w, size.h) || 0)

  // Markers and callouts are sized off the canvas, not fixed in pixels. Several
  // findings sit within a disc-width of each other, so a fixed badge that reads
  // fine on the desktop panel piles into an unreadable stack on a phone-width
  // fundus. Scaling keeps their crowding constant across sizes.
  const badge = Math.round(Math.max(14, Math.min(19, S * 0.04)))
  const calloutW = Math.max(150, Math.min(232, S - 32))

  const colors = useMemo(
    () => ({
      data: theme.palette.instrument.data,
      alert: theme.palette.instrument.alert,
      warn: theme.palette.instrument.warn,
      ok: theme.palette.instrument.ok,
      muted: theme.palette.instrument.textSecondary,
      text: theme.palette.instrument.text,
    }),
    [theme],
  )

  // Base retina. Independent of all interactive state on purpose.
  useEffect(() => {
    if (!baseRef.current || S < 8) return
    const ctx = setupCanvas(baseRef.current, S, S)
    if (ctx) renderFundus(ctx, geo, S)
  }, [geo, S])

  // Annotation layer.
  useEffect(() => {
    if (!overlayRef.current || S < 8) return
    const ctx = setupCanvas(overlayRef.current, S, S)
    if (!ctx) return
    renderFundusOverlay(ctx, geo, S, {
      scanY,
      findings,
      active: activeFinding,
      hovered: hoveredFinding,
      showFindings: analysis === 'analyzed',
      colors,
    })
  }, [geo, S, scanY, findings, activeFinding, hoveredFinding, analysis, colors])

  const pointerToScan = useCallback(
    (e: React.PointerEvent) => {
      const el = e.currentTarget as HTMLElement
      const r = el.getBoundingClientRect()
      dispatch(scrubScanY((e.clientY - r.top) / r.height))
    },
    [dispatch],
  )

  const dragging = useRef(false)

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 0.08 : 0.02
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault()
        dispatch(scrubScanY(scanY - step))
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault()
        dispatch(scrubScanY(scanY + step))
      } else if (e.key === 'Home') {
        e.preventDefault()
        dispatch(scrubScanY(0))
      } else if (e.key === 'End') {
        e.preventDefault()
        dispatch(scrubScanY(1))
      }
    },
    [dispatch, scanY],
  )

  return (
    <Box
      ref={wrapRef}
      sx={{
        position: 'relative',
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        aspectRatio: '1 / 1',
        width: '100%',
      }}
    >
      <Box
        role="slider"
        tabIndex={0}
        aria-label="B-scan position across the fundus"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scanY * 100)}
        aria-valuetext={`Scan line at ${Math.round(scanY * 100)}% from superior`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          dragging.current = true
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
          pointerToScan(e)
        }}
        onPointerMove={(e) => {
          if (dragging.current) pointerToScan(e)
        }}
        onPointerUp={(e) => {
          dragging.current = false
          ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
        }}
        sx={{
          position: 'relative',
          width: S,
          height: S,
          cursor: 'crosshair',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        <canvas ref={baseRef} style={{ position: 'absolute', inset: 0, display: 'block' }} />
        <canvas ref={overlayRef} style={{ position: 'absolute', inset: 0, display: 'block', pointerEvents: 'none' }} />

        {analysis === 'analyzed' &&
          findings.map((f, i) => {
            const on = activeFinding === f.id || hoveredFinding === f.id
            const col = severityColor(f.severity, colors)
            return (
              <Box
                key={f.id}
                component="button"
                aria-label={`${f.label}. Confidence ${Math.round(f.confidence * 100)} percent.`}
                aria-pressed={activeFinding === f.id}
                onPointerDown={(e: React.PointerEvent) => e.stopPropagation()}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation()
                  dispatch(setActiveFinding(f.id))
                }}
                onMouseEnter={() => dispatch(setHoveredFinding(f.id))}
                onMouseLeave={() => dispatch(setHoveredFinding(null))}
                sx={(t) => ({
                  position: 'absolute',
                  left: `${(f.x + f.r * 0.707) * 100}%`,
                  top: `${(f.y - f.r * 0.707) * 100}%`,
                  transform: 'translate(-50%, -50%)',
                  width: badge,
                  height: badge,
                  display: 'grid',
                  placeItems: 'center',
                  p: 0,
                  border: `1px solid ${col}`,
                  borderRadius: 0,
                  background: on ? col : 'rgba(8,6,4,0.72)',
                  color: on ? (t.palette.mode === 'dark' ? '#0A0A0B' : '#FCFBF8') : col,
                  font: `500 ${Math.round(badge * 0.56)}px/1 ${t.typography.mono.fontFamily}`,
                  cursor: 'pointer',
                  transition: `all ${t.transitions.duration.shortest}ms`,
                  '&:hover': { transform: 'translate(-50%, -50%) scale(1.15)' },
                })}
              >
                {i + 1}
              </Box>
            )
          })}

        {/* Callout for the finding under focus. Only one is ever shown — six
            permanent labels would bury the image they are describing. */}
        {analysis === 'analyzed' &&
          (() => {
            const id = hoveredFinding ?? activeFinding
            const f = findings.find((x) => x.id === id)
            if (!f) return null
            const right = f.x < 0.5
            return (
              <Box
                sx={(t) => ({
                  position: 'absolute',
                  left: `${f.x * 100}%`,
                  top: `${(f.y + f.r) * 100}%`,
                  transform: `translate(${right ? '-10%' : '-90%'}, 10px)`,
                  width: calloutW,
                  maxWidth: `calc(100% - 8px)`,
                  p: 1,
                  border: `1px solid ${severityColor(f.severity, colors)}`,
                  background: t.palette.mode === 'dark' ? 'rgba(10,10,11,0.94)' : 'rgba(252,251,248,0.96)',
                  pointerEvents: 'none',
                  zIndex: 3,
                })}
              >
                <Typography variant="label" sx={{ color: severityColor(f.severity, colors), display: 'block' }}>
                  {f.severity === 'normal' ? 'Normal' : f.severity}
                </Typography>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.text, mt: 0.5, lineHeight: 1.35 })}
                >
                  {f.label}
                </Typography>
                <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary, mt: 0.5 })}>
                  {Math.round(f.confidence * 100)}% · {f.modality}
                </Typography>
              </Box>
            )
          })()}
      </Box>
    </Box>
  )
}
