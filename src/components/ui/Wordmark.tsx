import { Box, Typography, useTheme } from '@mui/material'

interface WordmarkProps {
  size?: number
}

/**
 * The mark: a ring for the neuroretinal rim, broken at 138.7° — the exact
 * wedge angle src/retina/fundus.ts uses for this project's demo case, not a
 * rounded stand-in. It reads as an instrument rather than another AI-vision
 * eyeball, and the break carries two meanings at once: clinically it is the
 * ISNT-rule rim defect the viewer reports, and conceptually it is a circle
 * that hasn't been closed — the same idea as "seven systems, one picture"
 * stated as a shape instead of a sentence.
 *
 * The cup dot (0.62 C/D, the same ratio reported in the viewer) only appears
 * at 32px and above. Below that it was tested down to 16px and the second
 * colour stops resolving before the ring itself does, so it drops rather than
 * degrading into noise — see the mark study for the size ladder this is based on.
 */
export function Wordmark({ size = 20 }: WordmarkProps) {
  const theme = useTheme()
  const t = theme.palette.instrument
  const duotone = size >= 32

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        viewBox="0 0 100 100"
        sx={{ width: size, height: size, display: 'block', flexShrink: 0 }}
        aria-hidden="true"
      >
        <path
          d="M 19.89 63.5 A 33 33 0 1 1 32.77 78.15"
          fill="none"
          stroke={t.signal}
          strokeWidth={duotone ? 9 : 11}
          strokeLinecap="butt"
        />
        {duotone && <circle cx="39.49" cy="59.25" r="7.5" fill={t.data} />}
      </Box>
      <Typography
        component="span"
        sx={(t) => ({
          fontFamily: t.typography.h1.fontFamily,
          fontSize: size * 0.98,
          lineHeight: 1,
          letterSpacing: '-0.01em',
          color: t.palette.instrument.text,
        })}
      >
        AIShiro
      </Typography>
    </Box>
  )
}
