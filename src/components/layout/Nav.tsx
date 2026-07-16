import { useEffect, useState, type MouseEvent } from 'react'
import { Box, Button, Container, Divider, Link, Menu, MenuItem, Typography } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store'
import { toggleMode } from '@/store/themeSlice'
import { Wordmark } from '@/components/ui/Wordmark'
import { nav } from '@/data/content'

export function Nav() {
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const [scrolled, setScrolled] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const menuOpen = Boolean(menuAnchor)
  const openMenu = (e: MouseEvent<HTMLElement>) => setMenuAnchor(e.currentTarget)
  const closeMenu = () => setMenuAnchor(null)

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
            <Wordmark size={33}/>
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

            <Button variant="contained" href="#viewer" sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
              Open viewer
            </Button>

            <Box
              component="button"
              id="nav-menu-button"
              onClick={openMenu}
              aria-label="Open menu"
              aria-haspopup="true"
              aria-controls={menuOpen ? 'nav-menu' : undefined}
              aria-expanded={menuOpen}
              sx={(t) => ({
                display: { xs: 'grid', md: 'none' },
                width: 34,
                height: 34,
                placeItems: 'center',
                border: `1px solid ${menuOpen ? t.palette.instrument.signal : t.palette.instrument.line}`,
                background: 'transparent',
                color: menuOpen ? t.palette.instrument.signal : t.palette.instrument.textSecondary,
                cursor: 'pointer',
                transition: `all ${t.transitions.duration.shortest}ms`,
                '&:hover': { borderColor: t.palette.instrument.signal, color: t.palette.instrument.signal },
              })}
            >
              {/* Three rules that fold into a cross when open. */}
              <Box component="svg" viewBox="0 0 16 16" sx={{ width: 14, height: 14 }} aria-hidden="true">
                {menuOpen ? (
                  <>
                    <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" stroke="currentColor" strokeWidth="1.25" />
                    <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" stroke="currentColor" strokeWidth="1.25" />
                  </>
                ) : (
                  <>
                    <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" stroke="currentColor" strokeWidth="1.25" />
                    <line x1="2.5" y1="8" x2="13.5" y2="8" stroke="currentColor" strokeWidth="1.25" />
                    <line x1="2.5" y1="11.5" x2="13.5" y2="11.5" stroke="currentColor" strokeWidth="1.25" />
                  </>
                )}
              </Box>
            </Box>
          </Box>
        </Box>

        <Menu
          id="nav-menu"
          anchorEl={menuAnchor}
          open={menuOpen}
          onClose={closeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{
            list: { 'aria-labelledby': 'nav-menu-button', sx: { py: 0.5 } },
            paper: {
              sx: (t) => ({
                mt: 1.25,
                minWidth: 210,
                border: `1px solid ${t.palette.instrument.line}`,
                background: t.palette.instrument.bgRaised,
                backgroundImage: 'none',
              }),
            },
          }}
        >
          {nav.map((n) => (
            <MenuItem key={n.href} component="a" href={n.href} onClick={closeMenu} sx={{ py: 1.25 }}>
              <Typography variant="label" sx={{ fontSize: '0.75rem' }}>
                {n.label}
              </Typography>
            </MenuItem>
          ))}
          <Divider sx={(t) => ({ my: 0.5, borderColor: t.palette.instrument.line })} />
          <MenuItem
            component="a"
            href="#viewer"
            onClick={closeMenu}
            sx={(t) => ({
              py: 1.25,
              color: t.palette.instrument.signal,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 3,
            })}
          >
            <Typography variant="label" sx={{ fontSize: '0.75rem', color: 'inherit' }}>
              Open viewer
            </Typography>
            <Box component="span" aria-hidden="true" sx={(t) => ({ fontFamily: t.typography.mono.fontFamily, lineHeight: 1 })}>
              →
            </Box>
          </MenuItem>
        </Menu>
      </Container>
    </Box>
  )
}
