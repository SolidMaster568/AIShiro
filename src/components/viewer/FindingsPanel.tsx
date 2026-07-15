import { Box, Collapse, Typography } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store'
import { setActiveFinding, setHoveredFinding, setScanY, setSweeping } from '@/store/viewerSlice'
import type { Finding, Severity } from '@/data/findings'

interface Props {
  findings: Finding[]
}

const SEVERITY_LABEL: Record<Severity, string> = {
  high: 'High',
  moderate: 'Moderate',
  low: 'Low',
  normal: 'Normal',
}

function sevColor(sev: Severity) {
  return (t: { palette: { instrument: Record<string, string> } }) => {
    switch (sev) {
      case 'high':
        return t.palette.instrument.alert
      case 'moderate':
        return t.palette.instrument.warn
      case 'low':
        return t.palette.instrument.textSecondary
      case 'normal':
        return t.palette.instrument.ok
    }
  }
}

/**
 * The findings list.
 *
 * Selecting a finding drives the scan line to the slice that demonstrates it —
 * that link is the product's actual claim made literal. A specialist should not
 * have to go hunting for the evidence behind an assertion; the instrument
 * should take them there.
 *
 * Confidence is always visible and never rounded to "high/low". A clinician
 * carries the liability for the decision, so they get the number.
 */
export function FindingsPanel({ findings }: Props) {
  const dispatch = useAppDispatch()
  const { activeFinding, analysis } = useAppSelector((s) => s.viewer)

  if (analysis === 'raw') {
    return (
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: 200 }}>
        <Typography
          variant="body2"
          sx={(t) => ({ color: t.palette.instrument.textTertiary, textAlign: 'center', maxWidth: 240 })}
        >
          Raw acquisition. This is what arrives from the device — and what a specialist reads unaided, 7.2 times per
          case.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {findings.map((f, i) => {
        const active = activeFinding === f.id
        return (
          <Box
            key={f.id}
            component="button"
            aria-expanded={active}
            onClick={() => {
              dispatch(setActiveFinding(f.id))
              dispatch(setSweeping(false))
              if (activeFinding !== f.id) dispatch(setScanY(f.scanY))
            }}
            onMouseEnter={() => dispatch(setHoveredFinding(f.id))}
            onMouseLeave={() => dispatch(setHoveredFinding(null))}
            sx={(t) => ({
              textAlign: 'left',
              display: 'block',
              width: '100%',
              p: 1.5,
              border: 'none',
              borderBottom: `1px solid ${t.palette.instrument.lineFaint}`,
              borderLeft: `2px solid ${active ? sevColor(f.severity)(t) : 'transparent'}`,
              background: active ? t.palette.instrument.bgInset : 'transparent',
              cursor: 'pointer',
              transition: `background ${t.transitions.duration.shortest}ms, border-color ${t.transitions.duration.shortest}ms`,
              '&:hover': { background: t.palette.instrument.bgInset },
              '&:last-of-type': { borderBottom: 'none' },
            })}
          >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
              <Box
                sx={(t) => ({
                  flexShrink: 0,
                  width: 16,
                  height: 16,
                  mt: 0.25,
                  display: 'grid',
                  placeItems: 'center',
                  border: `1px solid ${sevColor(f.severity)(t)}`,
                  color: sevColor(f.severity)(t),
                  font: `500 9px/1 ${t.typography.mono.fontFamily}`,
                })}
              >
                {i + 1}
              </Box>

              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.text, lineHeight: 1.35, fontSize: '0.8125rem' })}
                >
                  {f.label}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
                  <Typography
                    variant="label"
                    sx={(t) => ({ color: sevColor(f.severity)(t), fontSize: '0.625rem', letterSpacing: '0.12em' })}
                  >
                    {SEVERITY_LABEL[f.severity]}
                  </Typography>

                  {/* Confidence as a measured bar, not a badge. */}
                  <Box
                    sx={(t) => ({
                      flex: 1,
                      height: 2,
                      background: t.palette.instrument.lineFaint,
                      position: 'relative',
                      minWidth: 28,
                    })}
                  >
                    <Box
                      sx={(t) => ({
                        position: 'absolute',
                        inset: 0,
                        width: `${f.confidence * 100}%`,
                        background: t.palette.instrument.data,
                      })}
                    />
                  </Box>

                  <Typography
                    variant="mono"
                    sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.6875rem' })}
                  >
                    {Math.round(f.confidence * 100)}%
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Collapse in={active} timeout={180} unmountOnExit>
              <Box sx={{ pl: 3.5, pt: 1.25 }}>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', lineHeight: 1.5 })}
                >
                  {f.detail}
                </Typography>

                {f.metric && (
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 1.25 }}>
                    <Typography
                      variant="mono"
                      sx={(t) => ({
                        color: f.metric!.abnormal ? t.palette.instrument.alert : t.palette.instrument.ok,
                        fontSize: '1rem',
                      })}
                    >
                      {f.metric.value}
                    </Typography>
                    <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
                      {f.metric.unit} · ref {f.metric.ref}
                    </Typography>
                  </Box>
                )}

                <Typography
                  variant="label"
                  sx={(t) => ({ color: t.palette.instrument.textTertiary, mt: 1.25, display: 'block' })}
                >
                  {f.modality} · scan driven to slice
                </Typography>
              </Box>
            </Collapse>
          </Box>
        )
      })}
    </Box>
  )
}
