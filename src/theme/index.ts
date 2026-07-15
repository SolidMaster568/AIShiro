import { createTheme, type Theme } from '@mui/material/styles'
import { palette, font, radius, duration, easing, type Mode, type Tokens } from './tokens'

declare module '@mui/material/styles' {
  interface Palette {
    instrument: Tokens
  }
  interface PaletteOptions {
    instrument?: Tokens
  }
  interface TypographyVariants {
    display: React.CSSProperties
    mono: React.CSSProperties
    label: React.CSSProperties
    readout: React.CSSProperties
  }
  interface TypographyVariantsOptions {
    display?: React.CSSProperties
    mono?: React.CSSProperties
    label?: React.CSSProperties
    readout?: React.CSSProperties
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    display: true
    mono: true
    label: true
    readout: true
  }
}

/** MUI wants 25 elevations. We refuse all of them — this instrument is flat. */
const noShadows = Array(25).fill('none') as Theme['shadows']

export function createAppTheme(mode: Mode): Theme {
  const t = palette[mode]
  const isDark = mode === 'dark'

  return createTheme({
    palette: {
      mode,
      instrument: t,
      primary: { main: t.signal, contrastText: isDark ? '#0A0A0B' : '#FCFBF8' },
      secondary: { main: t.data, contrastText: isDark ? '#0A0A0B' : '#FCFBF8' },
      error: { main: t.alert },
      warning: { main: t.warn },
      success: { main: t.ok },
      background: { default: t.bg, paper: t.bgRaised },
      text: { primary: t.text, secondary: t.textSecondary, disabled: t.textTertiary },
      divider: t.line,
    },

    shape: { borderRadius: radius.sm },
    shadows: noShadows,

    transitions: {
      duration: { shortest: duration.fast, shorter: duration.fast, short: duration.base, standard: duration.base },
      easing: { easeInOut: easing.instrument, easeOut: easing.instrument, easeIn: easing.instrument },
    },

    typography: {
      fontFamily: font.ui,
      // Archivo's variable axis gives us real weights; we stay off 700 for body.
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 600,

      /** Editorial serif. Only for statements, never for UI. */
      display: {
        fontFamily: font.display,
        fontWeight: 400,
        fontSize: 'clamp(2.75rem, 7vw, 6rem)',
        lineHeight: 0.94,
        letterSpacing: '-0.025em',
      },
      h1: {
        fontFamily: font.display,
        fontWeight: 400,
        fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)',
        lineHeight: 0.98,
        letterSpacing: '-0.022em',
      },
      h2: {
        fontFamily: font.display,
        fontWeight: 400,
        fontSize: 'clamp(1.75rem, 3.6vw, 3rem)',
        lineHeight: 1.04,
        letterSpacing: '-0.018em',
      },
      h3: {
        fontFamily: font.ui,
        fontWeight: 500,
        fontSize: '1.375rem',
        lineHeight: 1.25,
        letterSpacing: '-0.012em',
      },
      h4: {
        fontFamily: font.ui,
        fontWeight: 500,
        fontSize: '1.0625rem',
        lineHeight: 1.35,
        letterSpacing: '-0.006em',
      },
      body1: {
        fontFamily: font.ui,
        fontWeight: 400,
        fontSize: '1rem',
        lineHeight: 1.62,
        letterSpacing: '-0.003em',
      },
      body2: {
        fontFamily: font.ui,
        fontWeight: 400,
        fontSize: '0.875rem',
        lineHeight: 1.58,
      },

      /** Every figure on this site is monospaced. */
      mono: {
        fontFamily: font.mono,
        fontWeight: 400,
        fontSize: '0.8125rem',
        lineHeight: 1.5,
        letterSpacing: '-0.01em',
        fontVariantNumeric: 'tabular-nums',
      },
      /** Device micro-label: OD · RIGHT, SCAN 04/17. */
      label: {
        fontFamily: font.mono,
        fontWeight: 500,
        fontSize: '0.6875rem',
        lineHeight: 1.2,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
      },
      /** Large measured value, as on a readout. */
      readout: {
        fontFamily: font.mono,
        fontWeight: 300,
        fontSize: 'clamp(1.75rem, 3vw, 2.75rem)',
        lineHeight: 1,
        letterSpacing: '-0.04em',
        fontVariantNumeric: 'tabular-nums',
      },

      button: {
        fontFamily: font.mono,
        fontWeight: 500,
        fontSize: '0.75rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      },
      overline: {
        fontFamily: font.mono,
        fontWeight: 500,
        fontSize: '0.6875rem',
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
      },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            colorScheme: mode,
          },
          '*, *::before, *::after': { boxSizing: 'border-box' },
          html: {
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            scrollBehavior: 'smooth',
          },
          body: {
            background: t.bg,
            color: t.text,
            // Faint instrument grid. Present, never noticed.
            backgroundImage: isDark
              ? `linear-gradient(${t.lineFaint} 1px, transparent 1px), linear-gradient(90deg, ${t.lineFaint} 1px, transparent 1px)`
              : `linear-gradient(${t.lineFaint} 1px, transparent 1px), linear-gradient(90deg, ${t.lineFaint} 1px, transparent 1px)`,
            backgroundSize: '64px 64px',
            backgroundPosition: '-1px -1px',
          },
          '::selection': {
            background: t.signal,
            color: isDark ? '#0A0A0B' : '#FCFBF8',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '*': {
              animationDuration: '0.01ms !important',
              animationIterationCount: '1 !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
          // Keyboard focus reads as an instrument bracket, not a browser halo.
          ':focus-visible': {
            outline: `1px solid ${t.signal}`,
            outlineOffset: 2,
          },
        },
      },

      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${t.line}`,
            borderRadius: radius.sm,
          },
        },
      },

      MuiButtonBase: {
        // The ripple is Material's signature. Remove it and half the tell goes.
        defaultProps: { disableRipple: true },
      },

      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: radius.sm,
            padding: '10px 18px',
            minHeight: 38,
            transition: `background ${duration.fast}ms ${easing.instrument}, border-color ${duration.fast}ms ${easing.instrument}, color ${duration.fast}ms ${easing.instrument}`,
          },
          contained: {
            background: t.signal,
            color: isDark ? '#0A0A0B' : '#FCFBF8',
            '&:hover': { background: t.signal, filter: 'brightness(1.08)' },
          },
          outlined: {
            borderColor: t.lineStrong,
            color: t.text,
            '&:hover': { borderColor: t.signal, background: t.signalWash },
          },
          text: {
            color: t.textSecondary,
            '&:hover': { color: t.text, background: 'transparent' },
          },
        },
      },

      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'small' },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.sm,
            background: t.bgSunken,
            fontFamily: font.ui,
            fontSize: '0.9375rem',
            '& fieldset': { borderColor: t.line },
            '&:hover fieldset': { borderColor: t.lineStrong },
            '&.Mui-focused fieldset': { borderColor: t.signal, borderWidth: 1 },
          },
          input: {
            padding: '11px 13px',
            '&::placeholder': { color: t.textTertiary, opacity: 1 },
          },
        },
      },

      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontFamily: font.mono,
            fontSize: '0.6875rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: t.textTertiary,
            '&.Mui-focused': { color: t.signal },
          },
        },
      },

      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            background: isDark ? '#1C1C20' : '#16150F',
            color: '#EDEBE7',
            border: `1px solid ${isDark ? t.lineStrong : 'transparent'}`,
            borderRadius: radius.sm,
            fontFamily: font.mono,
            fontSize: '0.6875rem',
            letterSpacing: '0.04em',
            padding: '6px 9px',
          },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: { borderColor: t.line },
        },
      },

      MuiLink: {
        defaultProps: { underline: 'none' },
        styleOverrides: {
          root: {
            color: t.textSecondary,
            transition: `color ${duration.fast}ms ${easing.instrument}`,
            '&:hover': { color: t.signal },
          },
        },
      },

      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.sm,
            color: t.textSecondary,
            '&:hover': { color: t.text, background: t.bgInset },
          },
        },
      },
    },
  })
}
