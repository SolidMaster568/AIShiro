import { useEffect, useState } from 'react'
import { Box, Typography } from '@mui/material'
import { useInView } from '@/hooks/useInView'
import { sources, formatCount } from '@/data/sources'

/**
 * Connect — the seven systems, resolving.
 *
 * This is the panel that makes the hero's "Seven systems" countable. Seven rows
 * link in sequence, four different wire formats among them, one study out the
 * other side. Nothing is migrated and nothing is replaced, which is the whole
 * of the vendor-neutral claim stated as a fact on screen rather than as an
 * adjective in a paragraph.
 */
export function ConnectDemo() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const [linked, setLinked] = useState(0)

  useEffect(() => {
    if (!inView || linked >= sources.length) return
    const t = setTimeout(() => setLinked((n) => n + 1), linked === 0 ? 260 : 190)
    return () => clearTimeout(t)
  }, [inView, linked])

  const done = linked >= sources.length

  return (
    <Box
      ref={ref}
      sx={(t) => ({
        border: `1px solid ${t.palette.instrument.line}`,
        background: t.palette.instrument.bgRaised,
      })}
    >
      <Box
        sx={(t) => ({
          display: 'flex',
          justifyContent: 'space-between',
          px: 1.75,
          py: 1.25,
          borderBottom: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
          Ingest
        </Typography>
        <Typography
          variant="label"
          sx={(t) => ({ color: done ? t.palette.instrument.data : t.palette.instrument.textTertiary })}
        >
          {done ? 'Linked' : `${linked} / ${sources.length}`}
        </Typography>
      </Box>

      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {sources.map((s, i) => {
          const on = i < linked
          return (
            <Box
              key={s.key}
              component="li"
              sx={(t) => ({
                display: 'grid',
                gridTemplateColumns: { xs: '1fr auto', sm: '1fr auto auto' },
                alignItems: 'center',
                gap: 1.5,
                px: 1.75,
                py: 1.375,
                borderBottom: `1px solid ${t.palette.instrument.lineFaint}`,
                '&:last-of-type': { borderBottom: 'none' },
                opacity: on ? 1 : 0.32,
                transition: `opacity 380ms ${t.transitions.easing.easeOut}`,
              })}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.text, fontSize: '0.875rem' })}>
                  {s.modality}
                </Typography>
                <Typography
                  variant="mono"
                  sx={(t) => ({
                    color: t.palette.instrument.textTertiary,
                    fontSize: '0.6875rem',
                    display: 'block',
                    mt: 0.25,
                  })}
                >
                  {s.detail}
                </Typography>
              </Box>

              {/* The format is the point — four of them, none negotiable. */}
              <Typography
                variant="mono"
                sx={(t) => ({
                  color: t.palette.instrument.textSecondary,
                  fontSize: '0.6875rem',
                  display: { xs: 'none', sm: 'block' },
                  minWidth: 44,
                  textAlign: 'right',
                })}
              >
                {s.format}
              </Typography>

              <Box
                sx={(t) => ({
                  width: 14,
                  height: 14,
                  display: 'grid',
                  placeItems: 'center',
                  color: on ? t.palette.instrument.data : t.palette.instrument.textTertiary,
                })}
              >
                {on ? (
                  <Box component="svg" viewBox="0 0 16 16" sx={{ width: 12, height: 12 }} aria-hidden="true">
                    <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  </Box>
                ) : (
                  <Box
                    sx={(t) => ({
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      border: `1px solid ${t.palette.instrument.lineStrong}`,
                    })}
                  />
                )}
              </Box>
            </Box>
          )
        })}
      </Box>

      <Box
        sx={(t) => ({
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          px: 1.75,
          py: 1.5,
          borderTop: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        {[
          { v: String(sources.length), k: 'systems' },
          { v: String(formatCount), k: 'formats' },
          { v: '1', k: 'study' },
        ].map((r, i) => (
          <Box key={r.k} sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
            {i > 0 && (
              <Typography
                variant="mono"
                sx={(t) => ({ color: t.palette.instrument.textTertiary, mr: 1.25 })}
                aria-hidden="true"
              >
                {i === 2 ? '→' : '·'}
              </Typography>
            )}
            <Typography
              variant="mono"
              sx={(t) => ({
                color: i === 2 ? t.palette.instrument.data : t.palette.instrument.text,
                fontSize: '1rem',
              })}
            >
              {r.v}
            </Typography>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              {r.k}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
