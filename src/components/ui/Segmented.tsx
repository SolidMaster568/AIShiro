import { Box, Typography } from '@mui/material'

interface Option<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  value: T
  options: readonly Option<T>[]
  onChange: (v: T) => void
  ariaLabel: string
  /** Tints the selected segment with the data colour rather than the signal. */
  accent?: 'signal' | 'data'
}

/**
 * A hardware-style segmented switch. Sharp, hairline-bordered, no sliding pill —
 * a physical mode switch is either in one position or the other.
 */
export function Segmented<T extends string>({ value, options, onChange, ariaLabel, accent = 'signal' }: SegmentedProps<T>) {
  return (
    <Box
      role="radiogroup"
      aria-label={ariaLabel}
      sx={(t) => ({
        display: 'inline-flex',
        border: `1px solid ${t.palette.instrument.line}`,
        background: t.palette.instrument.bgSunken,
      })}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <Box
            key={o.value}
            component="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            sx={(t) => ({
              px: 1.25,
              py: 0.625,
              border: 'none',
              borderRight: `1px solid ${t.palette.instrument.line}`,
              background: on ? t.palette.instrument[accent] : 'transparent',
              cursor: 'pointer',
              transition: `background ${t.transitions.duration.shortest}ms, color ${t.transitions.duration.shortest}ms`,
              '&:last-of-type': { borderRight: 'none' },
              '&:hover': { background: on ? t.palette.instrument[accent] : t.palette.instrument.bgInset },
            })}
          >
            <Typography
              variant="label"
              sx={(t) => ({
                fontSize: '0.625rem',
                color: on
                  ? t.palette.mode === 'dark'
                    ? '#0A0A0B'
                    : '#FCFBF8'
                  : t.palette.instrument.textSecondary,
              })}
            >
              {o.label}
            </Typography>
          </Box>
        )
      })}
    </Box>
  )
}
