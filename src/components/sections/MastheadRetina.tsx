import { useEffect, useRef } from 'react'
import { Box, keyframes } from '@mui/material'
import { getFundus } from '@/retina/fundus'
import { renderFundus } from '@/retina/renderFundus'
import { setupCanvas } from '@/retina/canvas'
import { useElementSize } from '@/hooks/useElementSize'

const sweep = keyframes`
  0%   { transform: translateY(20%); opacity: 0; }
  14%  { opacity: 1; }
  86%  { opacity: 1; }
  100% { transform: translateY(80%); opacity: 0; }
`

export function MastheadRetina() {
  const [wrapRef, size] = useElementSize<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
