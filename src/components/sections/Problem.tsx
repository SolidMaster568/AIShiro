import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { problem } from '@/data/content'

/**
 * The problem, stated as measurements.
 *
 * Every figure is AIShiro's own, lifted from the current site. The change is
 * presentation: on the live site these sit inside a sentence in a purple
 * gradient card ("Cognitive Overload 82% specialist report data ovrwhelm").
 * Here they are set as instrument readings, which is what they are.
 */
export function Problem() {
  return (
    <Section id="problem" eyebrow={problem.eyebrow} headline={problem.headline} lede={problem.lede}>
      <Box
        sx={(t) => ({
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
          border: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgRaised,
        })}
      >
        {problem.pains.map((p) => (
          <Box
            key={p.key}
            sx={(t) => ({
              p: { xs: 2.5, md: 3 },
              borderRight: { lg: `1px solid ${t.palette.instrument.line}` },
              borderBottom: { xs: `1px solid ${t.palette.instrument.line}`, lg: 'none' },
              '&:nth-of-type(2n)': { borderRight: { sm: 'none', lg: `1px solid ${t.palette.instrument.line}` } },
              '&:last-of-type': { borderRight: 'none', borderBottom: 'none' },
              position: 'relative',
              transition: `background ${t.transitions.duration.short}ms`,
              '&:hover': { background: t.palette.instrument.bgInset },
            })}
          >
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block' })}>
              {p.title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mt: 2.5, mb: 1.5 }}>
              <Typography variant="readout" sx={(t) => ({ color: t.palette.instrument.signal })}>
                {p.value}
              </Typography>
              <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textSecondary })}>
                {p.unit}
              </Typography>
            </Box>

            <Typography
              variant="body2"
              sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', lineHeight: 1.5 })}
            >
              {p.detail}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Market strip — the CEO's half of the argument, kept deliberately quiet. */}
      <Box
        sx={(t) => ({
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
          mt: 3,
          border: `1px solid ${t.palette.instrument.lineFaint}`,
        })}
      >
        {problem.market.map((m) => (
          <Box
            key={m.label}
            sx={(t) => ({
              px: 2,
              py: 2,
              borderRight: `1px solid ${t.palette.instrument.lineFaint}`,
              borderBottom: { xs: `1px solid ${t.palette.instrument.lineFaint}`, md: 'none' },
              '&:last-of-type': { borderRight: 'none' },
            })}
          >
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.25 }}>
              <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.text, fontSize: '1.125rem' })}>
                {m.value}
              </Typography>
              <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.75rem' })}>
                {m.unit}
              </Typography>
            </Box>
            <Typography
              variant="label"
              sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.5625rem', mt: 0.75, display: 'block' })}
            >
              {m.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Section>
  )
}
