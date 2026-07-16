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
