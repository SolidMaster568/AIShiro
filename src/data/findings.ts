import type { FundusGeometry } from '@/retina/fundus'

/**
 * Model findings for the demo study.
 *
 * Positions are derived from the fundus geometry rather than hard-coded, so
 * they follow the anatomy when the eye is switched OD ↔ OS. Each finding also
 * carries the scan line position that demonstrates it — selecting "RNFL wedge"
 * drives the B-scan to the slice where the thinning is actually visible, which
 * is the whole argument of the product in one gesture.
 *
 * The clinical picture is a coherent one: this is an eye with early-to-moderate
 * glaucomatous optic neuropathy. The signs agree with each other on purpose —
 * an elevated cup, inferior rim loss, a matching RNFL wedge, and a disc
 * haemorrhage are the classic constellation, and a reviewer who knows the
 * disease should find nothing here that contradicts anything else.
 */

export type Severity = 'high' | 'moderate' | 'low' | 'normal'

export interface Finding {
  id: string
  label: string
  detail: string
  /** Model confidence, 0..1. */
  confidence: number
  severity: Severity
  /** Position on the fundus, normalised. */
  x: number
  y: number
  /** Marker radius, normalised. */
  r: number
  /** Measured value, where the finding is quantitative. */
  metric?: { value: string; unit: string; ref: string; abnormal: boolean }
  /** Scan line position that best demonstrates this finding. */
  scanY: number
  /** Which modality produced it. */
  modality: 'Fundus' | 'OCT' | 'Fundus + OCT'
}

export function buildFindings(geo: FundusGeometry): Finding[] {
  const temporal = geo.eye === 'OD' ? -1 : 1

  // Mid-wedge, roughly halfway along the defect.
  const wedgeX = geo.disc.x + Math.cos(geo.wedge.angle) * (geo.discRx + geo.wedge.length * 0.42)
  const wedgeY = geo.disc.y + Math.sin(geo.wedge.angle) * (geo.discRx + geo.wedge.length * 0.42)

  return [
    {
      id: 'rnfl-wedge',
      label: 'RNFL wedge defect, inferotemporal',
      detail:
        'A wedge of nerve fibre loss radiating from the inferotemporal disc margin. Corroborated on OCT by focal thinning in the same sector.',
      confidence: 0.94,
      severity: 'high',
      x: wedgeX,
      y: wedgeY,
      r: 0.085,
      metric: { value: '68', unit: 'µm', ref: '≥ 90 µm', abnormal: true },
      scanY: wedgeY,
      modality: 'Fundus + OCT',
    },
    {
      id: 'cd-ratio',
      label: 'Cup-to-disc ratio elevated',
      detail:
        'Vertical cup-to-disc measured at 0.62 against a 0.5 reference. Consistent with the rim loss below rather than with a physiologically large disc.',
      confidence: 0.97,
      severity: 'moderate',
      x: geo.disc.x,
      y: geo.disc.y,
      r: geo.discRx * 1.35,
      metric: { value: '0.62', unit: 'C/D', ref: '< 0.50', abnormal: true },
      scanY: geo.disc.y,
      modality: 'Fundus + OCT',
    },
    {
      id: 'rim-thinning',
      label: 'Inferior neuroretinal rim thinning',
      detail:
        'The inferior rim is the thinnest sector, violating the ISNT rule. In a healthy nerve the inferior rim should be the thickest.',
      confidence: 0.91,
      severity: 'high',
      x: geo.disc.x,
      y: geo.disc.y + geo.discRy * 0.92,
      r: 0.058,
      metric: { value: 'I < T', unit: 'ISNT', ref: 'I ≥ S ≥ N ≥ T', abnormal: true },
      scanY: geo.disc.y + geo.discRy * 0.8,
      modality: 'Fundus',
    },
    {
      id: 'disc-heme',
      label: 'Disc haemorrhage (Drance)',
      detail:
        'Splinter haemorrhage at the inferotemporal disc margin, tracking along the nerve fibre layer. Associated with ongoing progression rather than established damage.',
      confidence: 0.88,
      severity: 'high',
      x: geo.hemorrhage.x,
      y: geo.hemorrhage.y,
      r: 0.045,
      scanY: geo.hemorrhage.y,
      modality: 'Fundus',
    },
    {
      id: 'ppa',
      label: 'Peripapillary atrophy, beta zone',
      detail:
        'A crescent of exposed sclera and RPE loss at the temporal disc margin. Common and non-specific on its own; contributory in this constellation.',
      confidence: 0.79,
      severity: 'low',
      x: geo.disc.x + temporal * geo.discRx * 1.25,
      y: geo.disc.y - geo.discRy * 0.2,
      r: 0.05,
      scanY: geo.disc.y - geo.discRy * 0.2,
      modality: 'Fundus',
    },
    {
      id: 'macula-normal',
      label: 'Macula within normal limits',
      detail:
        'Foveal contour preserved, central subfield thickness normal, no fluid or drusen. Reported so it is explicitly cleared, not silently skipped.',
      confidence: 0.96,
      severity: 'normal',
      x: geo.fovea.x,
      y: geo.fovea.y,
      r: geo.maculaR * 0.72,
      // Matches what the engine reports for this slice. A finding that
      // contradicts the instrument beside it is worse than no finding.
      metric: { value: '264', unit: 'µm', ref: '250–320 µm', abnormal: false },
      scanY: geo.fovea.y,
      modality: 'OCT',
    },
  ]
}

/** Study metadata for the instrument chrome. Synthetic — and labelled as such. */
export const study = {
  patientId: 'AIS-0417-SYN',
  age: 64,
  sex: 'F',
  acquired: '17 APR · 09:42',
  device: 'Synthesised · procedural model',
  iop: { value: '18', unit: 'mmHg', ref: '10–21' },
  va: { value: '6/9', unit: 'Snellen', ref: '6/6' },
  impression: 'Early-to-moderate glaucomatous optic neuropathy, inferotemporal predominance.',
} as const
