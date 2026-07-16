import { useEffect, useMemo, useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store'
import { setAnalysis, setEye, setScanY, type AnalysisMode, type Eye } from '@/store/viewerSlice'
import { getFundus } from '@/retina/fundus'
import { buildFindings, study } from '@/data/findings'
import { Segmented } from '@/components/ui/Segmented'
import { FundusPanel } from './FundusPanel'
import { OctPanel } from './OctPanel'
import { FindingsPanel } from './FindingsPanel'

const ANALYSIS_OPTIONS = [
  { value: 'raw' as const, label: 'Raw' },
  { value: 'analyzed' as const, label: 'Analysed' },
]

const EYE_OPTIONS = [
  { value: 'OD' as const, label: 'OD · R' },
  { value: 'OS' as const, label: 'OS · L' },
]

/**
 * The viewer.
 *
 * This is the section that replaces the current site's static "Glaucoma
 * Visualizer" JPEG. Everything in it derives from one procedural geometry:
 * the fundus draws it, the B-scan slices it, and the findings sit on it at
 * known coordinates.
 *
 * The raw/analysed switch is the argument in miniature — flip to Raw and the
 * image is exactly as hard to read as it is in clinic; flip back and the model
 * has done the assembling. Nothing about that comparison is staged.
 */
export function GlaucomaViewer() {
  const dispatch = useAppDispatch()
  const { eye, analysis, sweeping } = useAppSelector((s) => s.viewer)

  // The eye is expensive to grow and must be stable across renders.
  const geo = useMemo(() => getFundus(eye), [eye])
  const findings = useMemo(() => buildFindings(geo), [geo])

  const rootRef = useRef<HTMLDivElement>(null)
  const visible = useRef(false)

  // Idle attract sweep. It runs only while the viewer is actually on screen,
  // and any deliberate interaction kills it for good — a demo that keeps
  // wrestling the cursor back is worse than no demo.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver((e) => {
      visible.current = e[0]?.isIntersecting ?? false
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!sweeping) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let t = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (visible.current) {
        t += dt / 4200
        // Ease across the pole rather than sweeping linearly — it dwells near
        // the fovea and the disc, which is where there is something to see.
        const p = (Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) / 2
        dispatch(setScanY(0.3 + p * 0.32))
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sweeping, dispatch])

  return (
    <Box
      ref={rootRef}
      sx={(t) => ({
        border: `1px solid ${t.palette.instrument.lineStrong}`,
        background: t.palette.instrument.bgRaised,
      })}
    >
      {/* Instrument header. On phones the meta line and the two mode switches
          split into two deliberate rows rather than wrapping into each other. */}
      <Box
        sx={(t) => ({
          display: 'flex',
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1.25, sm: 1.5 },
          px: { xs: 1.5, md: 2 },
          py: 1.25,
          borderBottom: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, md: 2.5 }, flexWrap: 'wrap' }}>
          <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.text })}>
            {study.patientId}
          </Typography>
          <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
            {study.age}
            {study.sex} · {study.acquired}
          </Typography>
          {/* An unmissable claim about what this data is. A viewer this
              convincing must never be mistakable for a real patient. */}
          <Box
            sx={(t) => ({
              px: 0.75,
              py: 0.25,
              border: `1px solid ${t.palette.instrument.signalDim}`,
              color: t.palette.instrument.signal,
            })}
          >
            <Typography variant="label" sx={{ fontSize: '0.5625rem' }}>
              Synthetic study
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            justifyContent: { xs: 'space-between', sm: 'flex-start' },
            flexShrink: 0,
          }}
        >
          <Segmented
            value={eye}
            options={EYE_OPTIONS}
            onChange={(v: Eye) => dispatch(setEye(v))}
            ariaLabel="Select eye"
          />
          <Segmented
            value={analysis}
            options={ANALYSIS_OPTIONS}
            onChange={(v: AnalysisMode) => dispatch(setAnalysis(v))}
            ariaLabel="Raw or analysed view"
            accent="data"
          />
        </Box>
      </Box>

      {/* Body. The tracks are minmax(0, …) — including the single mobile column —
          so a track can shrink below its content. Without the 0 floor the fundus's
          square (a fixed pixel size) becomes the column's minimum width, the column
          refuses to shrink on resize, and the whole viewer holds its desktop size. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.05fr) minmax(0, 1fr)' },
        }}
      >
        {/* Fundus column. */}
        <Box
          sx={(t) => ({
            minWidth: 0,
            borderRight: { md: `1px solid ${t.palette.instrument.line}` },
            borderBottom: { xs: `1px solid ${t.palette.instrument.line}`, md: 'none' },
            display: 'flex',
            flexDirection: 'column',
          })}
        >
          <Box
            sx={(t) => ({
              display: 'flex',
              justifyContent: 'space-between',
              px: 1.5,
              py: 0.875,
              borderBottom: `1px solid ${t.palette.instrument.lineFaint}`,
            })}
          >
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              Colour fundus · {eye}
            </Typography>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              Drag to scan
            </Typography>
          </Box>

          <Box sx={{ p: { xs: 1.5, md: 2 }, display: 'flex', justifyContent: 'center' }}>
            <FundusPanel geo={geo} findings={findings} />
          </Box>

          <Box
            sx={(t) => ({
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              borderTop: `1px solid ${t.palette.instrument.lineFaint}`,
              mt: 'auto',
            })}
          >
            {[
              { k: 'IOP', v: `${study.iop.value} ${study.iop.unit}`, ref: study.iop.ref, alert: false },
              { k: 'Visual acuity', v: study.va.value, ref: study.va.ref, alert: true },
              { k: 'Findings', v: `${findings.filter((f) => f.severity !== 'normal').length}`, ref: 'flagged', alert: true },
            ].map((r) => (
              <Box
                key={r.k}
                sx={(t) => ({
                  px: 1.5,
                  py: 1.25,
                  borderRight: `1px solid ${t.palette.instrument.lineFaint}`,
                  '&:last-of-type': { borderRight: 'none' },
                })}
              >
                <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block' })}>
                  {r.k}
                </Typography>
                <Typography
                  variant="mono"
                  sx={(t) => ({
                    color: r.alert && analysis === 'analyzed' ? t.palette.instrument.warn : t.palette.instrument.text,
                    fontSize: '0.875rem',
                    mt: 0.5,
                    display: 'block',
                  })}
                >
                  {r.v}
                </Typography>
                <Typography
                  variant="mono"
                  sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.625rem' })}
                >
                  {r.ref}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Analysis column. */}
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Box
            sx={(t) => ({
              display: 'flex',
              justifyContent: 'space-between',
              px: 1.5,
              py: 0.875,
              borderBottom: `1px solid ${t.palette.instrument.lineFaint}`,
            })}
          >
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              OCT B-scan · linked
            </Typography>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.data })}>
              {analysis === 'analyzed' ? 'Segmented' : 'Unprocessed'}
            </Typography>
          </Box>

          <OctPanel geo={geo} />

          <Box
            sx={(t) => ({
              display: 'flex',
              justifyContent: 'space-between',
              px: 1.5,
              py: 0.875,
              borderTop: `1px solid ${t.palette.instrument.line}`,
              borderBottom: `1px solid ${t.palette.instrument.line}`,
              background: t.palette.instrument.bgInset,
            })}
          >
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              Findings
            </Typography>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary })}>
              {analysis === 'analyzed' ? `${findings.length} reported` : 'Hidden'}
            </Typography>
          </Box>

          <FindingsPanel findings={findings} />
        </Box>
      </Box>

      {/* Impression bar. */}
      <Box
        sx={(t) => ({
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 0.5, sm: 2 },
          px: { xs: 1.5, md: 2 },
          py: 1.25,
          borderTop: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgInset,
        })}
      >
        <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, flexShrink: 0 })}>
          Impression
        </Typography>
        <Typography
          variant="body2"
          sx={(t) => ({
            color: analysis === 'analyzed' ? t.palette.instrument.text : t.palette.instrument.textTertiary,
            fontSize: '0.8125rem',
          })}
        >
          {analysis === 'analyzed' ? study.impression : 'Switch to Analysed to see the model’s reading.'}
        </Typography>
      </Box>
    </Box>
  )
}
