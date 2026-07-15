/**
 * Clinical Instrument — design tokens.
 *
 * The palette is derived from ophthalmic imaging rather than chosen for taste:
 * a fundus photograph really is amber, the optic disc really is pale bone, and
 * retinal vessels really are oxblood. Using those values as the brand palette
 * means the product surface and the marketing surface agree with each other,
 * and it puts the site somewhere no other AI health company currently sits.
 *
 * Teal is the one non-anatomical colour. That is deliberate: it marks anything
 * the machine produced (overlays, confidence, segmentation) so a clinician can
 * always tell at a glance what the eye showed vs. what the model inferred.
 */

/** Raw anatomical colours used by the canvas renderers. Not UI colours. */
export const fundus = {
  /** Retinal ground, lit centre → shadowed periphery. */
  groundInner: '#D4762B',
  groundMid: '#B4551C',
  groundOuter: '#6E2C0E',
  groundEdge: '#2A0F05',
  /** Optic nerve head: bright, slightly cool bone. */
  disc: '#F2E4C4',
  discRim: '#D8B77E',
  cup: '#FBF4E2',
  /** Macula: a darker, avascular well. */
  macula: '#7A2F0F',
  fovea: '#5A1F08',
  /** Vasculature. Arteries run brighter and thinner than veins. */
  artery: '#C0341C',
  vein: '#8A1B10',
} as const

/** OCT B-scans are near-monochrome with a warm cast on our instrument. */
export const oct = {
  void: '#07070A',
  vitreous: '#0C0D11',
  rnfl: '#E8DFC9',
  gcl: '#9C9483',
  ipl: '#6E6960',
  inl: '#A8A091',
  opl: '#605C54',
  onl: '#3A3833',
  elm: '#8C8578',
  ez: '#F0E7D2',
  rpe: '#FFF8E6',
  choroid: '#4A4239',
} as const

export const palette = {
  dark: {
    /** Instrument housing. Warm-shifted black — pure #000 reads as a void. */
    bg: '#0A0A0B',
    bgRaised: '#111113',
    bgSunken: '#050506',
    bgInset: '#161619',
    /** Hairlines. An instrument is defined by its rules, not its shadows. */
    line: '#26262A',
    lineStrong: '#3A3A41',
    lineFaint: '#1A1A1D',
    text: '#EDEBE7',
    textSecondary: '#9A968E',
    textTertiary: '#66625B',
    /** Signal — the retina. */
    signal: '#E8963C',
    signalDim: '#8A5622',
    signalWash: 'rgba(232, 150, 60, 0.08)',
    /** Data — the machine. */
    data: '#4FD1C5',
    dataDim: '#2A6E68',
    dataWash: 'rgba(79, 209, 197, 0.08)',
    alert: '#E5484D',
    alertWash: 'rgba(229, 72, 77, 0.10)',
    ok: '#5BB98B',
    warn: '#E8C15C',
  },
  light: {
    /** Bone. Reads as printed clinical paper, not as a white web page. */
    bg: '#F4F1EA',
    bgRaised: '#FCFBF8',
    bgSunken: '#E7E3D8',
    bgInset: '#EDEAE1',
    line: '#D6D0C2',
    lineStrong: '#B4AD9C',
    lineFaint: '#E3DFD3',
    text: '#16150F',
    textSecondary: '#57534A',
    textTertiary: '#88837A',
    signal: '#A85410',
    signalDim: '#C98A4B',
    signalWash: 'rgba(168, 84, 16, 0.07)',
    data: '#0B6B63',
    dataDim: '#3E9A93',
    dataWash: 'rgba(11, 107, 99, 0.07)',
    alert: '#C02A2F',
    alertWash: 'rgba(192, 42, 47, 0.08)',
    ok: '#2F7D55',
    warn: '#8A6A16',
  },
} as const

export type Mode = keyof typeof palette
export type Tokens = (typeof palette)[Mode]

export const font = {
  /** Editorial display. Carries the clinical-journal register. */
  display: '"Instrument Serif", "Iowan Old Style", Georgia, serif',
  /** UI. Archivo is what the current site already loads — continuity, on purpose. */
  ui: '"Archivo Variable", "Archivo", system-ui, -apple-system, sans-serif',
  /** Data. Every number on this site is monospaced. Instruments don't kern figures. */
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
} as const

/**
 * Radii stay under 4px on purpose. The single loudest tell of a generated
 * marketing page is the 24px pill; measuring hardware has corners.
 */
export const radius = {
  none: 0,
  sm: 2,
  md: 3,
  lg: 4,
  pill: 999,
} as const

export const duration = {
  /** Instrument motion is short and damped. Nothing floats. */
  fast: 120,
  base: 220,
  slow: 420,
  scan: 1800,
} as const

export const easing = {
  /** Mechanical settle — fast out, precise stop. No bounce, ever. */
  instrument: 'cubic-bezier(0.2, 0.0, 0.0, 1.0)',
  enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const
