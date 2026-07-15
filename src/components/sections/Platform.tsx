import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { platform } from '@/data/content'

export function Platform() {
  return (
    <Section id="platform" eyebrow={platform.eyebrow} headline={platform.headline} lede={platform.lede}>
      <Box
        sx={(t) => ({
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          border: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgRaised,
        })}
      >
        {platform.capabilities.map((c, i) => (
          <Box
            key={c.key}
            sx={(t) => ({
              p: { xs: 3, md: 4 },
              borderRight: { md: i % 2 === 0 ? `1px solid ${t.palette.instrument.line}` : 'none' },
              borderBottom: i < platform.capabilities.length - (i % 2 === 0 ? 2 : 1) ? `1px solid ${t.palette.instrument.line}` : { xs: `1px solid ${t.palette.instrument.line}`, md: 'none' },
              position: 'relative',
              '&:last-of-type': { borderBottom: 'none' },
            })}
          >
            {/* Index, set as a specimen number. */}
            <Typography
              variant="mono"
              sx={(t) => ({ color: t.palette.instrument.signalDim, fontSize: '0.6875rem', display: 'block', mb: 2 })}
            >
              {String(i + 1).padStart(2, '0')}
            </Typography>

            <Typography variant="h3" sx={(t) => ({ color: t.palette.instrument.text, mb: 1.5 })}>
              {c.title}
            </Typography>

            <Typography
              variant="body1"
              sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.9375rem', maxWidth: 460 })}
            >
              {c.detail}
            </Typography>
          </Box>
        ))}
      </Box>
    </Section>
  )
}
