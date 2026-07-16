import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { company, brand } from '@/data/content'
import { Team } from './Team'

export function Company() {
  return (
    <Section id="company" eyebrow={company.eyebrow} headline={company.headline}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' },
          gap: { xs: 5, md: 10 },
          alignItems: 'start',
        }}
      >
        <Box>
          {company.body.map((p, i) => (
            <Typography
              key={i}
              variant="body1"
              sx={(t) => ({
                color: i === 0 ? t.palette.instrument.text : t.palette.instrument.textSecondary,
                fontSize: i === 0 ? '1.125rem' : '1rem',
                mb: 3,
                '&:last-of-type': { mb: 0 },
              })}
            >
              {p}
            </Typography>
          ))}
        </Box>

        {/* The real address — the live footer still ships a placeholder one. */}
        <Box
          sx={(t) => ({
            border: `1px solid ${t.palette.instrument.line}`,
            background: t.palette.instrument.bgRaised,
            p: 3,
          })}
        >
          <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mb: 2 })}>
            Registered office
          </Typography>
          <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.text, lineHeight: 1.7 })}>
            {brand.address}
          </Typography>

          <Box sx={(t) => ({ height: '1px', background: t.palette.instrument.lineFaint, my: 3 })} />

          <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mb: 2 })}>
            Position
          </Typography>
          <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.textSecondary, lineHeight: 1.7 })}>
            Vendor-neutral. Decision support, not decision making.
          </Typography>
        </Box>
      </Box>

      <Team />
    </Section>
  )
}
