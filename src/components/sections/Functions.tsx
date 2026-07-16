import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { functions } from '@/data/content'
import { ConnectDemo } from '@/components/functions/ConnectDemo'
import { CorrelateDemo } from '@/components/functions/CorrelateDemo'
import { TrackDemo } from '@/components/functions/TrackDemo'
import { ReportDemo } from '@/components/functions/ReportDemo'

const DEMOS: Record<string, ReactNode> = {
  connect: <ConnectDemo />,
  correlate: <CorrelateDemo />,
  track: <TrackDemo />,
  report: <ReportDemo />,
}

/**
 * The functions section.
 *
 * Alternating rows rather than a grid of cards: each demo needs real width, and
 * the alternation keeps the eye moving down an eight-panel section instead of
 * scanning a wall. The text column carries the argument; the panel proves it.
 */
export function Functions() {
  return (
    <Section id="platform" eyebrow={functions.eyebrow} headline={functions.headline} lede={functions.lede}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 8, md: 12 } }}>
        {functions.items.map((f, i) => {
          const flip = i % 2 === 1
          return (
            <Box
              key={f.key}
              sx={{
                display: 'grid',
                // The columns swap with the row, not just the order — otherwise
                // the alternating rows hand the demo the narrow column half the
                // time and squeeze panels that have a fixed minimum width.
                gridTemplateColumns: { xs: '1fr', md: flip ? '1fr 0.72fr' : '0.72fr 1fr' },
                gap: { xs: 3, md: 7 },
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  order: { xs: 0, md: flip ? 1 : 0 },
                  // The text column hugs the demo rather than the page edge.
                  pl: { md: flip ? 2 : 0 },
                  pr: { md: flip ? 0 : 2 },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.signalDim, fontSize: '0.6875rem' })}>
                    {f.index}
                  </Typography>
                  <Box sx={(t) => ({ width: 14, height: '1px', background: t.palette.instrument.line })} />
                </Box>

                <Typography variant="h2" component="h3" sx={(t) => ({ color: t.palette.instrument.text, mb: 1 })}>
                  {f.title}
                </Typography>

                <Typography
                  variant="body1"
                  sx={(t) => ({ color: t.palette.instrument.signal, fontSize: '1.0625rem', mb: 2.5 })}
                >
                  {f.line}
                </Typography>

                <Typography
                  variant="body1"
                  sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.9375rem', maxWidth: 400 })}
                >
                  {f.detail}
                </Typography>
              </Box>

              <Box sx={{ order: { xs: 1, md: flip ? 0 : 1 }, minWidth: 0 }}>{DEMOS[f.key]}</Box>
            </Box>
          )
        })}
      </Box>
    </Section>
  )
}
