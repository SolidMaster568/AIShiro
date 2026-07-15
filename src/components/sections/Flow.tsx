import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { flow } from '@/data/content'

/**
 * The convergence diagram.
 *
 * The live site has this same idea — "Multiple Data Sources → Raw Data
 * Collection → Bottleneck → Actionable Intelligence" — but ships it as a flat
 * exported image. Built in layout instead, the bottleneck can actually be the
 * loudest thing on screen, which is the point the diagram exists to make.
 */
export function Flow() {
  return (
    <Section id="flow" eyebrow={flow.eyebrow} headline={flow.headline}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr auto 1fr auto 1fr' },
          alignItems: 'stretch',
          gap: { xs: 2, md: 0 },
        }}
      >
        {/* Sources. */}
        <Box
          sx={(t) => ({
            border: `1px solid ${t.palette.instrument.line}`,
            background: t.palette.instrument.bgRaised,
          })}
        >
          <Box sx={(t) => ({ px: 1.75, py: 1.25, borderBottom: `1px solid ${t.palette.instrument.line}` })}>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              Sources · {flow.sources.length}
            </Typography>
          </Box>
          {flow.sources.map((s) => (
            <Box
              key={s.key}
              sx={(t) => ({
                px: 1.75,
                py: 1.75,
                borderBottom: `1px solid ${t.palette.instrument.lineFaint}`,
                '&:last-of-type': { borderBottom: 'none' },
              })}
            >
              <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.text, fontSize: '0.875rem' })}>
                {s.label}
              </Typography>
              <Typography
                variant="mono"
                sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.6875rem', mt: 0.5, display: 'block' })}
              >
                {s.detail}
              </Typography>
            </Box>
          ))}
        </Box>

        <Connector />

        {/* Bottleneck — the loudest panel on the page, by design. */}
        <Box
          sx={(t) => ({
            border: `1px solid ${t.palette.instrument.alert}`,
            background: t.palette.instrument.alertWash,
            display: 'flex',
            flexDirection: 'column',
          })}
        >
          <Box sx={(t) => ({ px: 1.75, py: 1.25, borderBottom: `1px solid ${t.palette.instrument.alert}` })}>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.alert })}>
              {flow.stages[1].label}
            </Typography>
          </Box>
          <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 3 }}>
            {flow.bottleneck.map((b) => (
              <Box key={b.unit}>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                  <Typography variant="readout" sx={(t) => ({ color: t.palette.instrument.alert, fontSize: '1.875rem' })}>
                    {b.value}
                  </Typography>
                  <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textSecondary })}>
                    {b.unit}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.75rem', mt: 0.5 })}
                >
                  {b.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Connector />

        {/* Output. */}
        <Box
          sx={(t) => ({
            border: `1px solid ${t.palette.instrument.data}`,
            background: t.palette.instrument.dataWash,
            display: 'flex',
            flexDirection: 'column',
          })}
        >
          <Box sx={(t) => ({ px: 1.75, py: 1.25, borderBottom: `1px solid ${t.palette.instrument.data}` })}>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.data })}>
              {flow.stages[2].label}
            </Typography>
          </Box>
          <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography
              variant="body1"
              sx={(t) => ({ color: t.palette.instrument.text, fontSize: '1rem', lineHeight: 1.5, mb: 2.5 })}
            >
              {flow.stages[2].detail}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {flow.outputs.map((o) => (
                <Box key={o} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                  <Box
                    component="svg"
                    viewBox="0 0 16 16"
                    sx={(t) => ({ width: 12, height: 12, mt: 0.35, flexShrink: 0, color: t.palette.instrument.data })}
                    aria-hidden="true"
                  >
                    <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', lineHeight: 1.4 })}
                  >
                    {o}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Typography
              variant="body2"
              sx={(t) => ({
                color: t.palette.instrument.textTertiary,
                fontSize: '0.75rem',
                mt: 2.5,
                pt: 2,
                borderTop: `1px solid ${t.palette.instrument.lineFaint}`,
                lineHeight: 1.5,
              })}
            >
              AIShiro sits here — between the systems and the specialist, not in place of either.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Section>
  )
}

/** Hairline link between stages. Rotates to vertical on narrow screens. */
function Connector() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: { xs: '100%', md: 44 },
        height: { xs: 24, md: 'auto' },
      }}
    >
      <Box
        sx={(t) => ({
          background: t.palette.instrument.lineStrong,
          // '1px', never 1 — MUI's sizing transform reads a bare 1 as 100%.
          width: { xs: '1px', md: '100%' },
          height: { xs: '100%', md: '1px' },
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            right: { xs: 'auto', md: 0 },
            bottom: { xs: 0, md: 'auto' },
            left: { xs: '50%', md: 'auto' },
            top: { xs: 'auto', md: '50%' },
            transform: { xs: 'translate(-50%, 0)', md: 'translate(0, -50%)' },
            width: 0,
            height: 0,
            borderStyle: 'solid',
            borderWidth: { xs: '5px 4px 0 4px', md: '4px 0 4px 5px' },
            borderColor: { xs: `${t.palette.instrument.lineStrong} transparent transparent transparent`, md: `transparent transparent transparent ${t.palette.instrument.lineStrong}` },
          },
        })}
      />
    </Box>
  )
}
