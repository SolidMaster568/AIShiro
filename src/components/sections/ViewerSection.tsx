import { Box, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { GlaucomaViewer } from '@/components/viewer/GlaucomaViewer'

export function ViewerSection() {
  return (
    <Section
      id="viewer"
      eyebrow="The viewer"
      headline={'Not a screenshot.\nThe instrument.'}
      lede="A synthetic glaucoma study, rendered live in the browser. Drag the fundus to move the B-scan; the cross-section, the vessel shadows and the measurements all recompute from the same underlying anatomy. Switch to Raw to see what the specialist reads without help."
      maxWidth="xl"
    >
      <GlaucomaViewer />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          mt: 2.5,
          maxWidth: 780,
        }}
      >
        <Box sx={(t) => ({ width: 18, height: '1px', background: t.palette.instrument.lineStrong, mt: 1.2, flexShrink: 0 })} />
        <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.8125rem', lineHeight: 1.6 })}>
          The retina above is generated, not photographed — a vascular growth model with four arcades, an optic nerve
          head with a measurable cup, and a foveal avascular zone the vessels genuinely avoid. Every vessel the scan
          line crosses casts its shadow in the B-scan below, because that is what blood does to the probe beam. No
          patient data is involved, and none of it is a stock image.
        </Typography>
      </Box>
    </Section>
  )
}
