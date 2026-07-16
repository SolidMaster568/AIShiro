import { useEffect, useMemo, useState } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { useInView } from '@/hooks/useInView'
import { getFundus } from '@/retina/fundus'
import { buildFindings, study } from '@/data/findings'
import { progression } from '@/data/progression'

/**
 * Report — drafted by the model, signed by the clinician.
 *
 * This is where the 4.6 minutes actually come back: the assembling, the prior
 * comparison and the transcription are done, and what is left is the judgement.
 *
 * The plan field is deliberately left empty. Everything above it is observation
 * and measurement, which a model can do; the plan is a decision about a person,
 * which it should not. That empty field is the product's whole position, and it
 * is worth more than any feature in this section.
 */
export function ReportDemo() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const [typed, setTyped] = useState(0)
  const [signed, setSigned] = useState(false)

  const geo = useMemo(() => getFundus('OD'), [])
  const findings = useMemo(() => buildFindings(geo), [geo])

  const impression = study.impression

  useEffect(() => {
    if (!inView || typed >= impression.length) return
    const t = setTimeout(() => setTyped((n) => Math.min(impression.length, n + 2)), 14)
    return () => clearTimeout(t)
  }, [inView, typed, impression.length])

  const drafting = typed < impression.length

  return (
    <Box
      ref={ref}
      sx={(t) => ({
        border: `1px solid ${t.palette.instrument.line}`,
        background: t.palette.instrument.bgRaised,
      })}
    >
      <Box
        sx={(t) => ({
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 1.75,
          py: 1.25,
          borderBottom: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
          {study.patientId} · OD
        </Typography>
        <Box
          sx={(t) => ({
            px: 0.75,
            py: 0.25,
            border: `1px solid ${signed ? t.palette.instrument.ok : t.palette.instrument.warn}`,
            color: signed ? t.palette.instrument.ok : t.palette.instrument.warn,
          })}
        >
          <Typography variant="label" sx={{ fontSize: '0.5625rem' }}>
            {signed ? 'Signed' : drafting ? 'Drafting' : 'Draft · unsigned'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ p: { xs: 2, sm: 2.5 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Field label="Impression">
          <Typography
            variant="body2"
            sx={(t) => ({ color: t.palette.instrument.text, fontSize: '0.875rem', lineHeight: 1.55, minHeight: 42 })}
          >
            {impression.slice(0, typed)}
            {drafting && (
              <Box
                component="span"
                sx={(t) => ({
                  display: 'inline-block',
                  width: 7,
                  height: 14,
                  ml: 0.25,
                  background: t.palette.instrument.signal,
                  verticalAlign: 'text-bottom',
                })}
              />
            )}
          </Typography>
        </Field>

        <Field label={`Findings · ${findings.length}`}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.875 }}>
            {findings.map((f, i) => (
              <Box
                key={f.id}
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 1,
                  opacity: !drafting ? 1 : 0,
                  transform: !drafting ? 'none' : 'translateY(3px)',
                  transition: `opacity 320ms ${60 * i}ms, transform 320ms ${60 * i}ms`,
                }}
              >
                <Typography
                  variant="mono"
                  sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.6875rem', minWidth: 12 })}
                >
                  {i + 1}
                </Typography>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', flex: 1 })}
                >
                  {f.label}
                </Typography>
                {f.metric && (
                  <Typography
                    variant="mono"
                    sx={(t) => ({
                      color: f.metric!.abnormal ? t.palette.instrument.alert : t.palette.instrument.ok,
                      fontSize: '0.6875rem',
                      whiteSpace: 'nowrap',
                    })}
                  >
                    {f.metric.value} {f.metric.unit}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Field>

        <Field label="Progression">
          <Typography
            variant="body2"
            sx={(t) => ({
              color: t.palette.instrument.textSecondary,
              fontSize: '0.8125rem',
              opacity: !drafting ? 1 : 0,
              transition: 'opacity 320ms 420ms',
            })}
          >
            Global RNFL {progression.rate.toFixed(1)} µm/yr across 7 visits — accelerated since the Apr 2023 disc
            haemorrhage.
          </Typography>
        </Field>

        {/* The line the model does not cross. */}
        <Field label="Plan">
          {signed ? (
            <Typography
              variant="body2"
              sx={(t) => ({ color: t.palette.instrument.text, fontSize: '0.8125rem', fontStyle: 'italic' })}
            >
              Target IOP ≤ 15. Add prostaglandin analogue. Repeat fields and OCT in 4 months.
            </Typography>
          ) : (
            <Box
              sx={(t) => ({
                border: `1px dashed ${t.palette.instrument.lineStrong}`,
                px: 1.25,
                py: 1.25,
              })}
            >
              <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.6875rem' })}>
                Left to the clinician — the model reports, it does not prescribe.
              </Typography>
            </Box>
          )}
        </Field>
      </Box>

      <Box
        sx={(t) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: 1.75,
          py: 1.5,
          borderTop: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
          flexWrap: 'wrap',
        })}
      >
        <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.6875rem' })}>
          {signed ? 'Signed · A. Vermeulen · 17 Apr 09:47' : 'Drafted from 7 sources · 1.4 s'}
        </Typography>

        {!signed && (
          <Button variant="contained" size="small" disabled={drafting} onClick={() => setSigned(true)}>
            Review &amp; sign
          </Button>
        )}
      </Box>
    </Box>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mb: 1 })}>
        {label}
      </Typography>
      {children}
    </Box>
  )
}
