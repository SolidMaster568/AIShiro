import { useEffect, useMemo, useRef } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { useAppSelector } from '@/store'
import type { FundusGeometry } from '@/retina/fundus'
import { buildOct } from '@/retina/oct'
import { renderOct, renderOctOverlay } from '@/retina/renderOct'
import { setupCanvas } from '@/retina/canvas'
import { useElementSize } from '@/hooks/useElementSize'

interface Props {
  geo: FundusGeometry
}

/**
 * The B-scan.
 *
 * Recomputed from the shared geometry whenever the scan line moves, which is
 * the entire point of the panel: it is not a second picture of the same eye, it
 * is the same model sliced along a different axis. Move the line onto the fovea
 * and the pit is there because the pit was computed, not because it was drawn.
 */
export function OctPanel({ geo }: Props) {
  const theme = useTheme()
  const { scanY, analysis } = useAppSelector((s) => s.viewer)
  const [wrapRef, size] = useElementSize<HTMLDivElement>()
  const baseRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)

  const scan = useMemo(() => buildOct(geo, scanY), [geo, scanY])

  const W = Math.floor(size.w)
  const H = Math.floor(size.h)

  useEffect(() => {
    if (!baseRef.current || W < 8 || H < 8) return
    const ctx = setupCanvas(baseRef.current, W, H)
    if (ctx) renderOct(ctx, scan, W, H)
  }, [scan, W, H])

  useEffect(() => {
    if (!overlayRef.current || W < 8 || H < 8) return
    const ctx = setupCanvas(overlayRef.current, W, H)
    if (!ctx) return
    if (analysis !== 'analyzed') {
      ctx.clearRect(0, 0, W, H)
      return
    }
    renderOctOverlay(ctx, scan, W, H, {
      data: theme.palette.instrument.data,
      alert: theme.palette.instrument.alert,
      text: theme.palette.instrument.text,
    })
  }, [scan, W, H, analysis, theme])

  // The fovea sits only about a third of a disc diameter below the disc centre,
  // so a horizontal slice through one genuinely clips the other. Reporting only
  // the first match would be a small lie about what the scan contains.
  const crossing =
    scan.crossesDisc && scan.crossesFovea
      ? 'Fovea + nerve head'
      : scan.crossesDisc
        ? 'Optic nerve head'
        : scan.crossesFovea
          ? 'Fovea'
          : 'Peripheral retina'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Box
        ref={wrapRef}
        sx={(t) => ({
          position: 'relative',
          width: '100%',
          height: { xs: 150, sm: 180, md: 208 },
          background: '#07070A',
          borderBottom: `1px solid ${t.palette.instrument.line}`,
          overflow: 'hidden',
        })}
      >
        <canvas ref={baseRef} style={{ position: 'absolute', inset: 0, display: 'block' }} />
        <canvas ref={overlayRef} style={{ position: 'absolute', inset: 0, display: 'block' }} />

        {/* Depth ruler. An OCT without a scale is a picture, not a measurement. */}
        <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 44, pointerEvents: 'none' }}>
          {[0, 250, 500, 750].map((um) => (
            <Box
              key={um}
              sx={{
                position: 'absolute',
                top: `${(um / 1000) * 100}%`,
                left: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              <Box sx={{ width: 6, height: '1px', background: 'rgba(232,223,201,0.4)' }} />
              <Typography
                sx={{
                  font: `400 9px/1 ${theme.typography.mono.fontFamily}`,
                  color: 'rgba(232,223,201,0.5)',
                }}
              >
                {um}
              </Typography>
            </Box>
          ))}
        </Box>

        <Typography
          sx={{
            position: 'absolute',
            right: 8,
            top: 6,
            font: `500 9px/1 ${theme.typography.mono.fontFamily}`,
            letterSpacing: '0.14em',
            color: 'rgba(232,223,201,0.55)',
            pointerEvents: 'none',
          }}
        >
          µm · DEPTH
        </Typography>
      </Box>

      {/* Live readout strip. These figures move as the line moves. */}
      <Box
        sx={(t) => ({
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' },
          borderTop: `1px solid ${t.palette.instrument.lineFaint}`,
        })}
      >
        {[
          {
            k: 'Slice',
            v: crossing,
            mono: false,
            alert: false,
          },
          {
            // Only meaningful where the slice crosses the measurement ring.
            // Off the ring we report a dash rather than a number that would be
            // compared against a reference it does not belong to.
            k: 'RNFL · peripapillary',
            v: scan.peripapillary ? `${scan.rnflMicrons.toFixed(0)} µm` : '—',
            mono: true,
            alert: scan.peripapillary && scan.rnflMicrons < 90,
          },
          {
            k: 'Central subfield',
            v: scan.crossesFovea ? `${scan.centralMicrons.toFixed(0)} µm` : '—',
            mono: true,
            alert: false,
          },
        ].map((r) => (
          <Box
            key={r.k}
            // Stable hook for the interaction tests; the visible label is copy
            // and will change, the readout's identity will not.
            data-readout={r.k.split(' ')[0].toLowerCase()}
            sx={(t) => ({
              px: 1.5,
              py: 1.25,
              borderRight: `1px solid ${t.palette.instrument.lineFaint}`,
              '&:last-of-type': { borderRight: 'none' },
            })}
          >
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block' })}>
              {r.k}
            </Typography>
            <Typography
              variant={r.mono ? 'mono' : 'body2'}
              sx={(t) => ({
                color: r.alert ? t.palette.instrument.alert : t.palette.instrument.text,
                mt: 0.5,
                display: 'block',
                fontSize: '0.8125rem',
              })}
            >
              {r.v}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
