import { Box, Typography } from '@mui/material'
import { team } from '@/data/content'
import udayaPhoto from '@/assets/team/udaya-malla.png'
import yagnicPhoto from '@/assets/team/yagnic-vanam.png'
import seemaPhoto from '@/assets/team/seema-banerjee.png'

const PHOTOS: Record<string, string> = {
  udaya: udayaPhoto,
  yagnic: yagnicPhoto,
  seema: seemaPhoto,
}

/**
 * Leadership.
 *
 * The three source photos don't match each other — two colour studio
 * headshots and one black-and-white casual shot, one of them with a circular
 * vignette already baked into its corners from a prior crop. Every photo gets
 * the same duotone treatment and a painted radial vignette that ramps to the
 * frame's own solid background colour at the edge.
 *
 * A CSS mask (fading to transparent) was tried first and rejected: two of
 * these photos have near-white backgrounds, so "transparent" at the edge
 * still shows those bright source pixels blended at reduced alpha, which
 * reads as a pale halo instead of disappearing. Painting an opaque vignette —
 * the same technique renderFundus.ts uses for the retina — hides the source
 * regardless of how bright it is, and reuses a visual idea the page already
 * has rather than introducing a new one.
 */
export function Team() {
  return (
    <Box sx={{ mt: { xs: 6, md: 9 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: { xs: 3, md: 4 } }}>
        <Box sx={(t) => ({ width: 18, height: '1px', background: t.palette.instrument.line })} />
        <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
          Leadership
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: { xs: 3, sm: 3 },
        }}
      >
        {team.map((p) => (
          <Box key={p.key}>
            <Box
              sx={(t) => ({
                position: 'relative',
                aspectRatio: '1 / 1',
                overflow: 'hidden',
                border: `1px solid ${t.palette.instrument.line}`,
                background: t.palette.instrument.bgInset,
                transition: `border-color ${t.transitions.duration.short}ms`,
                '&:hover': { borderColor: t.palette.instrument.signalDim },
                '&:hover img': { filter: 'grayscale(0.7) sepia(0.18) saturate(1.25) brightness(0.98) contrast(1.04)' },
              })}
            >
              <Box
                component="img"
                src={PHOTOS[p.key]}
                alt={p.name}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 22%',
                  filter: 'grayscale(1) sepia(0.2) saturate(1.15) brightness(0.92) contrast(1.06)',
                  transition: 'filter 320ms',
                }}
              />

              {/* Painted vignette, opaque at the edge — not a mask. A mask that
                  fades to transparent still shows bright source pixels blended
                  through; this instead ramps to the frame's own solid colour,
                  which hides the source completely regardless of how bright it
                  starts. */}
              <Box
                aria-hidden="true"
                sx={(t) => ({
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background: `radial-gradient(circle at 50% 38%, transparent 0%, transparent 40%, ${t.palette.instrument.bgInset} 82%)`,
                })}
              />
            </Box>

            <Typography variant="h3" sx={(t) => ({ color: t.palette.instrument.text, mt: 2, fontSize: '1.125rem' })}>
              {p.name}
            </Typography>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.signal, display: 'block', mt: 0.5 })}>
              {p.role}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
