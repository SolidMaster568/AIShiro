import { useEffect, useState } from 'react'
import { Box, Button, Container, Link, Typography } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store'
import { toggleMode } from '@/store/themeSlice'
import { Wordmark } from '@/components/ui/Wordmark'
import { nav } from '@/data/content'

/**
 * Sticky instrument bar.
 *
 * It gains a border and a backdrop only once the page has moved, so the hero
 * opens against clean space rather than under a permanent chrome strip.
 */
export function Nav() {
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <Box
      component="header"
      sx={(t) => ({
        position: 'sticky',
        top: 0,
        zIndex: 20,
        borderBottom: `1px solid ${scrolled ? t.palette.instrument.line : 'transparent'}`,
        background: scrolled
          ? t.palette.mode === 'dark'
            ? 'rgba(10,10,11,0.82)'
            : 'rgba(244,241,234,0.86)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        transition: `background ${t.transitions.duration.short}ms, border-color ${t.transitions.duration.short}ms`,
      })}
    >
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, gap: 2 }}>
          <Link href="#top" aria-label="AIShiro home" sx={{ display: 'flex' }}>
            <Wordmark />
          </Link>

          <Box
            component="nav"
            sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 3.5, ml: 'auto', mr: 1 }}
          >
            {nav.map((n) => (
              <Link key={n.href} href={n.href}>
                <Typography variant="label" sx={{ fontSize: '0.6875rem' }}>
                  {n.label}
                </Typography>
              </Link>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              component="button"
              onClick={() => dispatch(toggleMode())}
              aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              sx={(t) => ({
                width: 34,
                height: 34,
                display: 'grid',
                placeItems: 'center',
                border: `1px solid ${t.palette.instrument.line}`,
                background: 'transparent',
                color: t.palette.instrument.textSecondary,
                cursor: 'pointer',
                transition: `all ${t.transitions.duration.shortest}ms`,
                '&:hover': { borderColor: t.palette.instrument.signal, color: t.palette.instrument.signal },
              })}
            >
              {/* An aperture: filled when dark, open when light. */}
              <Box component="svg" viewBox="0 0 16 16" sx={{ width: 14, height: 14 }} aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
                <path
                  d={mode === 'dark' ? 'M8 1.75 A6.25 6.25 0 0 1 8 14.25 Z' : 'M8 4.5 A3.5 3.5 0 0 1 8 11.5 Z'}
                  fill="currentColor"
                />
              </Box>
            </Box>

            <Button variant="contained" href="#viewer" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Open viewer
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
