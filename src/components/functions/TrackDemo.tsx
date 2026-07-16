import { useMemo, useState } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { useInView } from '@/hooks/useInView'
import { progression, AGE_EXPECTED_RATE, type Visit } from '@/data/progression'

const W = 580
const H = 250
const PAD = { l: 42, r: 70, t: 18, b: 36 }
const PLOT_W = W - PAD.l - PAD.r
const PLOT_H = H - PAD.t - PAD.b

const X0 = 2019.9
const X1 = 2026.9
const Y0 = 80
const Y1 = 106

const x = (t: number) => PAD.l + ((t - X0) / (X1 - X0)) * PLOT_W
const y = (v: number) => PAD.t + ((Y1 - v) / (Y1 - Y0)) * PLOT_H

/**
 * Track — RNFL over six years.
 *
 * Single measure, single axis. RNFL and visual-field MD both decline here and it
 * is tempting to plot them together, but they have unrelated scales and units:
 * a second y-axis would let the two lines be aligned arbitrarily and invent a
 * correlation the data doesn't contain. One measure per plot.
 *
 * The reference line is age-expected thinning from the same starting point. The
 * wedge between it and the measured series is the loss attributable to disease
 * rather than to being 64 — which is the only comparison that makes a single
 * thickness meaningful.
 */
export function TrackDemo() {
  const theme = useTheme()
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const [hover, setHover] = useState<Visit | null>(null)

  const t = theme.palette.instrument
  const { visits, rate, rateBefore, rateAfter } = progression
  const first = visits[0]
  const last = visits[visits.length - 1]
  const event = visits.find((v) => v.event)

  const linePath = useMemo(
    () => visits.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(v.t)} ${y(v.rnfl)}`).join(' '),
    [visits],
  )

  // Age-expected trajectory from the same origin.
  const expectedAt = (tt: number) => first.rnfl + AGE_EXPECTED_RATE * (tt - first.t)
  const excessPath = useMemo(() => {
    const top = visits.map((v) => `${x(v.t)} ${y(expectedAt(v.t))}`)
    const bottom = [...visits].reverse().map((v) => `${x(v.t)} ${y(v.rnfl)}`)
    return `M ${top.join(' L ')} L ${bottom.join(' L ')} Z`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visits])

  const nearest = (clientX: number, rect: DOMRect) => {
    const svgX = ((clientX - rect.left) / rect.width) * W
    let best: Visit | null = null
    let bestD = Infinity
    for (const v of visits) {
      const d = Math.abs(x(v.t) - svgX)
      if (d < bestD) {
        bestD = d
        best = v
      }
    }
    return bestD < 60 ? best : null
  }

  return (
    <Box
      ref={ref}
      sx={{
        border: `1px solid ${t.line}`,
        background: t.bgRaised,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          px: 1.75,
          py: 1.25,
          borderBottom: `1px solid ${t.line}`,
          background: t.bgInset,
        }}
      >
        <Typography variant="label" sx={{ color: t.textTertiary }}>
          Global RNFL · 7 visits
        </Typography>
        <Typography variant="label" sx={{ color: t.alert }}>
          Progressing
        </Typography>
      </Box>

      <Box sx={{ p: { xs: 1, sm: 1.5 } }}>
        <Box
          component="svg"
          viewBox={`0 0 ${W} ${H}`}
          sx={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          onMouseMove={(e: React.MouseEvent<SVGSVGElement>) =>
            setHover(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))
          }
          onMouseLeave={() => setHover(null)}
        >
          <title>Retinal nerve fibre layer thickness by visit, 2020 to 2026</title>

          {/* Gridlines: hairline, solid, one step off the surface. */}
          {[80, 90, 100].map((v) => (
            <g key={v}>
              <line x1={PAD.l} y1={y(v)} x2={PAD.l + PLOT_W} y2={y(v)} stroke={t.lineFaint} strokeWidth={1} />
              <text
                x={PAD.l - 10}
                y={y(v)}
                textAnchor="end"
                dominantBaseline="central"
                style={{
                  font: `400 10px ${theme.typography.mono.fontFamily}`,
                  fill: t.textTertiary,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {v}
              </text>
            </g>
          ))}

          {[2020, 2022, 2024, 2026].map((v) => (
            <text
              key={v}
              x={x(v + 0.3)}
              y={PAD.t + PLOT_H + 20}
              textAnchor="middle"
              style={{
                font: `400 10px ${theme.typography.mono.fontFamily}`,
                fill: t.textTertiary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {v}
            </text>
          ))}

          {/* The disease, as an area: everything below age-expected. */}
          <path d={excessPath} fill={t.alert} fillOpacity={0.1} />

          {/* Age-expected reference. Dashed because it is a projection, not a
              measurement — the one place dashing carries meaning. */}
          <line
            x1={x(first.t)}
            y1={y(first.rnfl)}
            x2={x(last.t)}
            y2={y(expectedAt(last.t))}
            stroke={t.lineStrong}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
          <text
            x={x(last.t) + 8}
            y={y(expectedAt(last.t))}
            dominantBaseline="central"
            style={{ font: `400 9px ${theme.typography.mono.fontFamily}`, fill: t.textTertiary }}
          >
            age-expected
          </text>

          {/* The haemorrhage. Marked with a rule and named — never colour alone. */}
          {event && (
            <g>
              <line
                x1={x(event.t)}
                y1={PAD.t}
                x2={x(event.t)}
                y2={PAD.t + PLOT_H}
                stroke={t.alert}
                strokeWidth={1}
                strokeOpacity={0.45}
              />
              <text
                x={x(event.t)}
                y={PAD.t - 5}
                textAnchor="middle"
                style={{ font: `500 9px ${theme.typography.mono.fontFamily}`, fill: t.alert }}
              >
                ◆ haemorrhage
              </text>
            </g>
          )}

          {/* The measured series. */}
          <path
            d={linePath}
            fill="none"
            stroke={t.signal}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              strokeDasharray: 1200,
              strokeDashoffset: inView ? 0 : 1200,
              transition: 'stroke-dashoffset 1400ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />

          {visits.map((v) => (
            <circle
              key={v.t}
              cx={x(v.t)}
              cy={y(v.rnfl)}
              r={hover?.t === v.t ? 5.5 : 4}
              fill={v.event ? t.alert : t.signal}
              // 2px surface ring keeps the marker legible where it crosses the line.
              stroke={t.bgRaised}
              strokeWidth={2}
              style={{ opacity: inView ? 1 : 0, transition: 'opacity 400ms 900ms, r 140ms' }}
            />
          ))}

          {/* Endpoint only — a number on every point is noise. */}
          <text
            x={x(last.t) + 9}
            y={y(last.rnfl)}
            dominantBaseline="central"
            style={{
              font: `500 12px ${theme.typography.mono.fontFamily}`,
              fill: t.text,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {last.rnfl} µm
          </text>

          {/* Crosshair + tooltip. */}
          {hover && (
            <g pointerEvents="none">
              <line
                x1={x(hover.t)}
                y1={PAD.t}
                x2={x(hover.t)}
                y2={PAD.t + PLOT_H}
                stroke={t.lineStrong}
                strokeWidth={1}
              />
              <rect
                x={Math.min(x(hover.t) + 8, W - 104)}
                y={y(hover.rnfl) - 32}
                width={96}
                height={26}
                fill={theme.palette.mode === 'dark' ? '#1C1C20' : '#16150F'}
                stroke={t.lineStrong}
                strokeWidth={1}
              />
              <text
                x={Math.min(x(hover.t) + 8, W - 104) + 8}
                y={y(hover.rnfl) - 19}
                style={{ font: `400 9px ${theme.typography.mono.fontFamily}`, fill: '#9A968E' }}
              >
                {hover.label}
              </text>
              <text
                x={Math.min(x(hover.t) + 8, W - 104) + 8}
                y={y(hover.rnfl) - 9}
                style={{
                  font: `500 10px ${theme.typography.mono.fontFamily}`,
                  fill: '#EDEBE7',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {hover.rnfl} µm{hover.event ? ' · haemorrhage' : ''}
              </text>
            </g>
          )}
        </Box>
      </Box>

      {/* Rates, computed by regression rather than asserted. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          borderTop: `1px solid ${t.line}`,
          background: t.bgInset,
        }}
      >
        {[
          { k: 'Before', v: rateBefore, ref: '2020–23' },
          { k: 'After', v: rateAfter, ref: 'since haemorrhage' },
          { k: 'Age-expected', v: AGE_EXPECTED_RATE, ref: 'healthy 64y' },
        ].map((r, i) => (
          <Box
            key={r.k}
            sx={{
              px: 1.75,
              py: 1.5,
              borderRight: i < 2 ? `1px solid ${t.lineFaint}` : 'none',
            }}
          >
            <Typography variant="label" sx={{ color: t.textTertiary, display: 'block' }}>
              {r.k}
            </Typography>
            <Typography
              variant="mono"
              sx={{
                color: i === 2 ? t.textSecondary : i === 1 ? t.alert : t.text,
                fontSize: '0.9375rem',
                mt: 0.5,
                display: 'block',
              }}
            >
              {r.v.toFixed(1)} µm/yr
            </Typography>
            <Typography variant="mono" sx={{ color: t.textTertiary, fontSize: '0.625rem' }}>
              {r.ref}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Table twin — the values are never gated behind a hover. */}
      <Box
        component="table"
        sx={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        }}
      >
        <caption>Global RNFL thickness by visit</caption>
        <thead>
          <tr>
            <th>Visit</th>
            <th>RNFL (µm)</th>
            <th>Event</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((v) => (
            <tr key={v.t}>
              <td>{v.label}</td>
              <td>{v.rnfl}</td>
              <td>{v.event ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </Box>

      <Box sx={{ px: 1.75, py: 1.5, borderTop: `1px solid ${t.line}` }}>
        <Typography variant="body2" sx={{ color: t.textSecondary, fontSize: '0.8125rem', lineHeight: 1.5 }}>
          Overall {rate.toFixed(1)} µm/yr against {AGE_EXPECTED_RATE.toFixed(1)} expected for the age. The
          haemorrhage at the 2023 visit is a known predictor of progression — and the rate roughly doubles after it. No
          single visit shows that.
        </Typography>
      </Box>
    </Box>
  )
}
