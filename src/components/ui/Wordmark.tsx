import { Box, Typography } from '@mui/material'

interface WordmarkProps {
  size?: number
}

/**
 * The mark is an optic nerve head: an outer disc, an inset cup, and a notch in
 * the inferior rim. It is the same structure the viewer measures, drawn at
 * 20px — the logo is a diagram of what the product looks at.
 */
export function Wordmark({ size = 20 }: WordmarkProps) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        viewBox="0 0 24 24"
        sx={{ width: size, height: size, display: 'block', flexShrink: 0 }}
        aria-hidden="true"
      >
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.45"
        />
        {/* Cup, sitting slightly inferior — the rim is thinnest at the bottom. */}
        <ellipse cx="12" cy="12.8" rx="5" ry="5.6" fill="currentColor" opacity="0.16" />
        <ellipse cx="12" cy="12.8" rx="5" ry="5.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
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
