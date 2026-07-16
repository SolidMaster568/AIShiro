import { Box, Button, Container, Typography } from '@mui/material'
import { hero } from '@/data/content'
import { HeroRetina } from './HeroRetina'

export function Hero() {
  return (
    <Box
      id="top"
      component="section"
      sx={{
        position: 'relative',
        minHeight: { xs: 'auto', md: 'calc(100vh - 60px)' },
        display: 'flex',
        alignItems: 'center',
        py: { xs: 8, md: 4 },
        overflow: 'hidden',
        // Hero sits 60px down (below the sticky nav in flow); offsetting the
        // anchor by more than that clamps the "#top" jump to the true page top.
        scrollMarginTop: '72px',
      }}
    >
      <HeroRetina />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Held well clear of the retina; body copy must never sit on it. */}
        <Box sx={{ maxWidth: { xs: '100%', md: 560 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: { xs: 3, md: 4 } }}>
            <Box sx={(t) => ({ width: 18, height: '1px', background: t.palette.instrument.signal })} />
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.signal })}>
              {hero.eyebrow}
            </Typography>
          </Box>

          <Typography variant="display" component="h1" sx={(t) => ({ color: t.palette.instrument.text, mb: 4 })}>
            {hero.headline.split('\n').map((line, i) => (
              <Box
                key={i}
                component="span"
                sx={{
                  display: 'block',
                  // The second line is the resolution of the first; setting it
                  // in the signal colour makes the sentence turn rather than
                  // just continue.
                  color: i === 1 ? (t) => t.palette.instrument.signal : 'inherit',
                }}
              >
                {line}
              </Box>
            ))}
          </Typography>

          <Typography
            variant="body1"
            sx={(t) => ({
              color: t.palette.instrument.textSecondary,
              maxWidth: 560,
              fontSize: '1.0625rem',
              mb: 5,
            })}
          >
            {hero.lede}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: { xs: 6, md: 9 } }}>
            <Button variant="contained" href="#viewer">
              {hero.primaryCta}
            </Button>
            <Button variant="outlined" href="#problem">
              {hero.secondaryCta}
            </Button>
          </Box>

          {/* Readout strip. Their own numbers, stated as measurements. */}
          <Box
            sx={(t) => ({
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, auto)' },
              gap: { xs: 2.5, sm: 5 },
              justifyContent: 'start',
              pt: 3,
              borderTop: `1px solid ${t.palette.instrument.line}`,
              maxWidth: 560,
            })}
          >
            {hero.readout.map((r) => (
              <Box key={r.label} sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                <Typography
                  variant="mono"
                  sx={(t) => ({ color: t.palette.instrument.text, fontSize: '1.25rem', fontWeight: 300 })}
                >
                  {r.value}
                </Typography>
                <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.signal, fontSize: '0.75rem' })}>
                  {r.unit}
                </Typography>
                <Typography
                  variant="body2"
                  sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.75rem' })}
                >
                  {r.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
