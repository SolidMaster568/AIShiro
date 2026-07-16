import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { getFundus } from '@/retina/fundus'
import { renderFundus } from '@/retina/renderFundus'
import { buildVisualField } from '@/retina/visualField'
import { renderFieldGrayscale, degToPx, FIELD_EXTENT } from '@/retina/renderField'
import { setupCanvas } from '@/retina/canvas'
import { useInView } from '@/hooks/useInView'

const FUNDUS_PX = 208
const FIELD_PX = 232

/**
 * Correlate — structure against function.
 *
 * The two panels are not two illustrations of the same idea. The field is
 * *computed* from the fundus: the RNFL wedge's angle drives the arcuate
 * scotoma's position through the eye's own optics. Inferotemporal nerve fibre
 * loss can only produce a superior nasal defect, and when a clinician sees both,
 * the agreement between them is the diagnosis.
 *
 * Hovering either panel lights the corresponding region in the other.
 */
export function CorrelateDemo() {
  const theme = useTheme()
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const [hot, setHot] = useState(false)

  const geo = useMemo(() => getFundus('OD'), [])
  const field = useMemo(() => buildVisualField(geo), [geo])

  const fundusRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!fundusRef.current) return
    const ctx = setupCanvas(fundusRef.current, FUNDUS_PX, FUNDUS_PX)
    if (ctx) renderFundus(ctx, geo, FUNDUS_PX)
  }, [geo])

  useEffect(() => {
    if (!fieldRef.current) return
    const ctx = setupCanvas(fieldRef.current, FIELD_PX, FIELD_PX)
    if (ctx) renderFieldGrayscale(ctx, field, FIELD_PX)
  }, [field])

  const data = theme.palette.instrument.data
  const wedgeDeg = (geo.wedge.angle * 180) / Math.PI

  // Points the model attributes to the wedge — thresholded on deviation so the
  // ring marks measured loss, not the whole hemifield.
  const defectPoints = field.points.filter((p) => !p.blindSpot && p.deviation > 7)

  return (
    <Box
      ref={ref}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
      sx={(t) => ({
        border: `1px solid ${t.palette.instrument.line}`,
        background: t.palette.instrument.bgRaised,
      })}
    >
      <Box
        sx={(t) => ({
          display: 'flex',
          justifyContent: 'space-between',
          px: 1.75,
          py: 1.25,
          borderBottom: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
          Structure → function · OD
        </Typography>
        <Typography variant="label" sx={{ color: data }}>
          Agreement
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'auto auto auto' },
          alignItems: 'center',
          justifyContent: 'center',
          justifyItems: 'center',
          gap: { xs: 2, sm: 1 },
          p: { xs: 2, sm: 2.5 },
        }}
      >
        {/* Structure. */}
        <Box>
          <Box sx={{ position: 'relative', width: FUNDUS_PX, height: FUNDUS_PX }}>
            <canvas ref={fundusRef} style={{ display: 'block', borderRadius: '50%' }} />

            {/* The wedge sector, drawn over the tissue it describes. */}
            <Box
              component="svg"
              viewBox={`0 0 ${FUNDUS_PX} ${FUNDUS_PX}`}
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
              aria-hidden="true"
            >
              <path
                d={sectorPath(
                  geo.disc.x * FUNDUS_PX,
                  geo.disc.y * FUNDUS_PX,
                  geo.discRx * FUNDUS_PX * 1.1,
                  (geo.discRx + geo.wedge.length) * FUNDUS_PX,
                  geo.wedge.angle - geo.wedge.spread,
                  geo.wedge.angle + geo.wedge.spread,
                )}
                fill={data}
                fillOpacity={hot ? 0.28 : 0.16}
                stroke={data}
                strokeWidth={1}
                strokeOpacity={hot ? 0.9 : 0.5}
                style={{ transition: 'fill-opacity 220ms, stroke-opacity 220ms' }}
              />
            </Box>
          </Box>

          <Typography
            variant="label"
            sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mt: 1.25, textAlign: 'center' })}
          >
            RNFL wedge · {wedgeDeg.toFixed(0)}°
          </Typography>
          <Typography
            variant="mono"
            sx={(t) => ({
              color: t.palette.instrument.textSecondary,
              fontSize: '0.6875rem',
              display: 'block',
              textAlign: 'center',
              mt: 0.25,
            })}
          >
            inferotemporal
          </Typography>
        </Box>

        {/* The optics. */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.75,
            px: { xs: 0, sm: 1.5 },
            transform: { xs: 'rotate(90deg)', sm: 'none' },
          }}
          aria-hidden="true"
        >
          <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.5625rem' })}>
            Optics
          </Typography>
          <Box component="svg" viewBox="0 0 40 12" sx={{ width: 40, height: 12, color: data }}>
            <path d="M0 6 H32" stroke="currentColor" strokeWidth="1" />
            <path d="M32 2.5 L38 6 L32 9.5 Z" fill="currentColor" />
          </Box>
          <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.5625rem' })}>
            Invert
          </Typography>
        </Box>

        {/* Function. */}
        <Box>
          <Box
            sx={(t) => ({
              position: 'relative',
              width: FIELD_PX,
              height: FIELD_PX,
              borderRadius: '50%',
              border: `1px solid ${t.palette.instrument.line}`,
            })}
          >
            <canvas ref={fieldRef} style={{ display: 'block', borderRadius: '50%' }} />

            <Box
              component="svg"
              viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`}
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <title>Humphrey 24-2 visual field, right eye, decibel sensitivities</title>

              {/* Meridians. The horizontal is the one that matters — nerve fibre
                  does not cross it, so neither does the defect. */}
              <line
                x1={FIELD_PX / 2}
                y1={0}
                x2={FIELD_PX / 2}
                y2={FIELD_PX}
                stroke={theme.palette.instrument.lineStrong}
                strokeWidth={0.5}
                opacity={0.5}
              />
              <line
                x1={0}
                y1={FIELD_PX / 2}
                x2={FIELD_PX}
                y2={FIELD_PX / 2}
                stroke={theme.palette.instrument.lineStrong}
                strokeWidth={0.5}
                opacity={0.5}
              />

              {/* The measured decibels. The grayscale is the impression; these
                  are the data, and they keep the plot off colour-alone. */}
              {field.points.map((p) => {
                const cx = degToPx(p.x, FIELD_PX, 'x')
                const cy = degToPx(p.y, FIELD_PX, 'y')
                const g = p.blindSpot || p.db < 12
                return (
                  <text
                    key={`${p.x},${p.y}`}
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{
                      font: `500 7.5px ${theme.typography.mono.fontFamily}`,
                      fill: g ? '#EDEBE7' : '#16150F',
                      opacity: 0.85,
                    }}
                  >
                    {p.blindSpot ? '<0' : p.db}
                  </text>
                )
              })}

              {/* Where the model says the wedge landed. */}
              {inView &&
                defectPoints.map((p) => (
                  <circle
                    key={`d${p.x},${p.y}`}
                    cx={degToPx(p.x, FIELD_PX, 'x')}
                    cy={degToPx(p.y, FIELD_PX, 'y')}
                    r={7}
                    fill="none"
                    stroke={data}
                    strokeWidth={hot ? 1.4 : 1}
                    opacity={hot ? 0.95 : 0.55}
                    style={{ transition: 'opacity 220ms, stroke-width 220ms' }}
                  />
                ))}
            </Box>
          </Box>

          <Typography
            variant="label"
            sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mt: 1.25, textAlign: 'center' })}
          >
            24-2 · MD {field.md.toFixed(1)} dB
          </Typography>
          <Typography
            variant="mono"
            sx={(t) => ({
              color: t.palette.instrument.textSecondary,
              fontSize: '0.6875rem',
              display: 'block',
              textAlign: 'center',
              mt: 0.25,
            })}
          >
            superior nasal
          </Typography>
        </Box>
      </Box>

      <Box
        sx={(t) => ({
          px: 1.75,
          py: 1.5,
          borderTop: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Typography
          variant="body2"
          sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', lineHeight: 1.5 })}
        >
          The eye inverts. Nerve fibre lost <strong style={{ color: theme.palette.instrument.text }}>below and
          temporal</strong> to the disc can only cost vision <strong style={{ color: theme.palette.instrument.text }}>
          above and nasal</strong> — arcing around fixation, stopping dead at the horizontal. Two instruments, one
          lesion, agreeing.
        </Typography>
      </Box>
    </Box>
  )
}

/** An annular sector — the wedge, from the disc margin outward. */
function sectorPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const p = (r: number, a: number) => `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`
  const large = a1 - a0 > Math.PI ? 1 : 0
  return [
    `M ${p(r0, a0)}`,
    `L ${p(r1, a0)}`,
    `A ${r1} ${r1} 0 ${large} 1 ${p(r1, a1)}`,
    `L ${p(r0, a1)}`,
    `A ${r0} ${r0} 0 ${large} 0 ${p(r0, a0)}`,
    'Z',
  ].join(' ')
}

export { FIELD_EXTENT }
