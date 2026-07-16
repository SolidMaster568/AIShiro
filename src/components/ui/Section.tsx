import { Box, Container, Typography, type SxProps, type Theme } from '@mui/material'
import type { ReactNode } from 'react'

interface SectionProps {
  id?: string
  eyebrow?: string
  /** Newlines become deliberate line breaks — display type is set, not flowed. */
  headline?: string
  lede?: string
  children?: ReactNode
  /** Wide sections (the viewer) need more room than a text column. */
  maxWidth?: 'md' | 'lg' | 'xl'
  sx?: SxProps<Theme>
}

export function Section({ id, eyebrow, headline, lede, children, maxWidth = 'lg', sx }: SectionProps) {
  return (
    <Box
      component="section"
      id={id}
      // scrollMarginTop offsets anchor jumps by the 60px sticky nav (+12px gap)
      // so a section heading lands clear of the header instead of under it.
      sx={[{ py: { xs: 8, md: 14 }, position: 'relative', scrollMarginTop: '72px' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Container maxWidth={maxWidth}>
        {(eyebrow || headline || lede) && (
          <Box sx={{ mb: { xs: 5, md: 8 }, maxWidth: 880 }}>
            {eyebrow && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                {/* A measurement tick, not a decorative dot. '1px' is load-bearing:
                    MUI reads a bare 1 as 100% and the tick becomes a bar. */}
                <Box sx={(t) => ({ width: 18, height: '1px', background: t.palette.instrument.signal })} />
                <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.signal })}>
                  {eyebrow}
                </Typography>
              </Box>
            )}

            {headline && (
              <Typography variant="h1" component="h2" sx={(t) => ({ color: t.palette.instrument.text, mb: lede ? 3 : 0 })}>
                {headline.split('\n').map((line, i) => (
                  <Box key={i} component="span" sx={{ display: 'block' }}>
                    {line}
                  </Box>
                ))}
              </Typography>
            )}

            {lede && (
              <Typography
                variant="body1"
                sx={(t) => ({ color: t.palette.instrument.textSecondary, maxWidth: 620, fontSize: '1.0625rem' })}
              >
                {lede}
              </Typography>
            )}
          </Box>
        )}
        {children}
      </Container>
    </Box>
  )
}
