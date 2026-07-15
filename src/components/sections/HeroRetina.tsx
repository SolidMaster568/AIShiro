import { useEffect, useRef } from 'react'
import { Box, keyframes } from '@mui/material'
import { getFundus } from '@/retina/fundus'
import { renderFundus } from '@/retina/renderFundus'
import { setupCanvas } from '@/retina/canvas'
import { useElementSize } from '@/hooks/useElementSize'

/**
 * The hero's retina.
 *
 * Rendered once and then left alone; the sweep is a CSS-animated element rather
 * than a canvas redraw loop, because nothing about the retina itself changes as
 * the line crosses it. A rAF loop here would burn a frame budget re-drawing
 * identical pixels behind a moving gradient.
 *
 * It is confined to the right of the hero and masked hard toward the headline.
 * A fundus is a bright saturated object and it will win any contrast fight with
 * body copy that it is allowed to enter — so it is not allowed to enter.
 *
 * aria-hidden: it carries mood, not information. The information is in the
 * viewer, which is labelled and reachable by keyboard.
 */
const sweep = keyframes`
  0%   { transform: translateY(20%); opacity: 0; }
  14%  { opacity: 1; }
  86%  { opacity: 1; }
  100% { transform: translateY(80%); opacity: 0; }
`

export function HeroRetina() {
  const [wrapRef, size] = useElementSize<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Oversized so the eye bleeds off the top, bottom and right rather than
  // sitting fully inside the frame — a complete circle floating on the bone
  // reads as a picture of an eye; a cropped one reads as looking through the
  // instrument at one.
  const S = Math.floor(Math.min(size.h * 1.42, size.w * 1.5) || 0)

  useEffect(() => {
    if (!canvasRef.current || S < 8) return
    const ctx = setupCanvas(canvasRef.current, S, S)
    if (ctx) renderFundus(ctx, getFundus('OD'), S)
  }, [S])

  return (
    <Box
      ref={wrapRef}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 0,
        width: { xs: '100%', md: '58%' },
        overflow: 'hidden',
        // Hard fade toward the copy. On mobile the eye sits behind the text, so
        // it drops to a whisper instead.
        maskImage: {
          xs: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.35))',
          md: 'linear-gradient(90deg, transparent 2%, rgba(0,0,0,0.5) 34%, #000 62%)',
        },
        WebkitMaskImage: {
          xs: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.35))',
          md: 'linear-gradient(90deg, transparent 2%, rgba(0,0,0,0.5) 34%, #000 62%)',
        },
        opacity: { xs: 0.5, md: 1 },
        pointerEvents: 'none',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: { xs: '50%', md: '62%' },
          transform: 'translate(-50%, -50%)',
          width: S,
          height: S,
        }}
      >
        <canvas ref={canvasRef} style={{ display: 'block' }} />

        {/* The beam. Purely decorative here — the real one lives in the viewer. */}
        <Box
          sx={(t) => ({
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${t.palette.instrument.data}, transparent)`,
            boxShadow: `0 0 20px ${t.palette.instrument.data}`,
            opacity: 0.65,
            animation: `${sweep} 7.5s ${t.transitions.easing.easeInOut} infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none', top: '50%', opacity: 0.45 },
          })}
        />
      </Box>
    </Box>
  )
}
