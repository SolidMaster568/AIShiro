/**
 * Site copy.
 *
 * Every statistic here is carried over verbatim from the current aishiro.co
 * bundle — they are the company's own numbers and should not be invented or
 * drifted. What changed is the prose around them:
 *
 *   - the current site says "healthcare" throughout and never once says
 *     ophthalmology, which throws away the entire differentiator
 *   - the headline is now built from their own 7.2-sources figure rather than
 *     from an abstraction
 *   - "specialist report data ovrwhelm" and "All right reserved" are fixed
 *   - the placeholder footer address is replaced with the real Rotterdam one,
 *     which was already sitting unused in their bundle
 */

export const brand = {
  name: 'AIShiro',
  /** One name. The live site currently ships three. */
  tagline: 'The intelligence layer for ophthalmology',
  address: 'Westzeedijk, Rotterdam, South Holland 3016 AG, NL',
  year: new Date().getFullYear(),
} as const

export const nav = [
  { label: 'The problem', href: '#problem' },
  { label: 'Platform', href: '#platform' },
  { label: 'Viewer', href: '#viewer' },
  { label: 'Company', href: '#company' },
] as const

export const hero = {
  eyebrow: 'Clinical decision support · Ophthalmology',
  /** Built from their own "7.2 different sources per case". */
  headline: 'Seven systems.\nOne picture.',
  lede:
    'An ophthalmologist assembles a single case from 7.2 separate sources — imaging, notes, history, prior visits. AIShiro consolidates them into one reviewable picture and points to what matters, on top of the systems the hospital already runs.',
  primaryCta: 'Open the viewer',
  secondaryCta: 'See the problem',
  /** Instrument readout under the hero. Their numbers. */
  readout: [
    { value: '7.2', unit: 'sources', label: 'per case' },
    { value: '4.6', unit: 'min', label: 'spent navigating, per patient' },
    { value: '43', unit: '%', label: 'of clinical indicators missed' },
  ],
} as const

export const problem = {
  eyebrow: 'The problem',
  headline: 'The data arrived.\nThe attention did not.',
  lede:
    'Eye care generates more imaging per patient than almost any other specialty — OCT, fundus, visual fields, biometry, notes. None of it is scarce. What is scarce is the specialist reading it.',
  /** Verbatim figures from the live bundle, with the "ovrwhelm" typo fixed. */
  pains: [
    {
      key: 'cognitive',
      title: 'Cognitive overload',
      value: '82',
      unit: '%',
      detail: 'of specialists report data overwhelm',
    },
    {
      key: 'time',
      title: 'Time pressure',
      value: '4.6',
      unit: 'min',
      detail: 'per patient spent navigating systems, not examining',
    },
    {
      key: 'fragmentation',
      title: 'Data fragmentation',
      value: '7.2',
      unit: 'sources',
      detail: 'consulted for a single case',
    },
    {
      key: 'buried',
      title: 'Buried insights',
      value: '43',
      unit: '%',
      detail: 'of clinical indicators missed on review',
    },
  ],
  /** The market frame, for the CEO half of the room. */
  market: [
    { value: '22', unit: '%', label: 'Diagnostic delay' },
    { value: '37', unit: '%', label: 'Provider burnout' },
    { value: '18', unit: '%', label: 'Medical error rate' },
    { value: '$31', unit: 'B', label: 'Market opportunity' },
    { value: '74', unit: '%', label: 'ROI for AI solution' },
  ],
} as const

export const flow = {
  eyebrow: 'What actually happens',
  headline: 'Everything arrives.\nNothing is assembled.',
  sources: [
    { key: 'imaging', label: 'Medical imaging', detail: 'OCT · fundus · visual fields · biometry' },
    { key: 'ehr', label: 'EHR records', detail: 'Diagnoses · medications · procedures' },
    { key: 'history', label: 'Patient history', detail: 'Prior visits · progression · referrals' },
    { key: 'billing', label: 'Billing systems', detail: 'Coding · claims · utilisation' },
  ],
  stages: [
    { key: 'collect', label: 'Raw data collection', detail: 'Four systems, four formats, four logins.' },
    { key: 'bottleneck', label: 'The bottleneck', detail: 'One specialist, 4.6 minutes, 7.2 sources.', critical: true },
    { key: 'intelligence', label: 'Actionable intelligence', detail: 'What changed, what matters, what to do.' },
  ],
  /** The squeeze, in their own figures. Every source converges on one person. */
  bottleneck: [
    { value: '1', unit: 'specialist', label: 'holds the whole case' },
    { value: '4.6', unit: 'min', label: 'to navigate it' },
    { value: '7.2', unit: 'sources', label: 'to reconcile' },
  ],
  outputs: [
    'Prior visits already compared',
    'Change already surfaced',
    'Normal already dismissed',
    'Every inference traceable to its pixels',
  ],
} as const

/**
 * What the platform does.
 *
 * This replaces the old capability cards, which stated four *benefits*
 * ("Reporting and diagnostics", "No isolated silos", "Load, not volume",
 * "Earlier intervention") and left a reader unable to say what a single screen
 * did. Each function below carries its positioning in one line and then proves
 * it with a working panel, so the argument and the evidence sit together.
 */
export const functions = {
  eyebrow: 'What it does',
  headline: 'Four functions.\nEach one running.',
  lede:
    'Not screenshots, and not descriptions. Every panel below is live in this page, driven by the same engine as the viewer.',
  items: [
    {
      key: 'connect',
      index: '01',
      title: 'Connect',
      line: 'Nothing to rip out.',
      detail:
        'A single case is assembled from seven systems speaking four incompatible formats. AIShiro reads them where they already are — no migration, no standardisation project, no replacing the devices a clinic has already bought.',
    },
    {
      key: 'correlate',
      index: '02',
      title: 'Correlate',
      line: 'Structure predicts function.',
      detail:
        'Damage on the retina implies a specific, predictable hole in the patient’s vision. Reading the two modalities together — and checking whether they agree — is the diagnosis. Reading them in separate applications, ten minutes apart, is the problem.',
    },
    {
      key: 'track',
      index: '03',
      title: 'Track',
      line: 'A trend, not a snapshot.',
      detail:
        'Glaucoma is managed over decades. A single thickness means almost nothing without the slope through it, and the slope is invisible unless every prior visit has already been found, aligned and compared.',
    },
    {
      key: 'report',
      index: '04',
      title: 'Report',
      line: 'The model drafts. You sign.',
      detail:
        'The assembling, the measuring and the transcription are done before the specialist opens the case. What is left is the judgement — which is the part that needed a clinician in the first place.',
    },
  ],
} as const

export const company = {
  eyebrow: 'Who we are',
  headline: 'Built for the specialist,\nnot around them.',
  body: [
    'AIShiro is a vendor-neutral clinical decision support platform for ophthalmology. We integrate with existing hospital systems to consolidate and analyse multi-modal imaging, clinical notes and patient histories.',
    'The intent is narrow and deliberate: reduce the cognitive burden on specialists so they spend less time reviewing data and more time with the patient in front of them. The clinical decision stays with the clinician. Every inference the model makes is shown as an inference, traceable to the pixels it came from.',
  ],
} as const

/**
 * Leadership. Name and title only — no bios or descriptors invented here that
 * the company hasn't stated for public use.
 */
export const team = [
  { key: 'udaya', name: 'Udaya Malla', role: 'Founder & CEO' },
  { key: 'yagnic', name: 'Yagnic Vanam', role: 'CTO' },
  { key: 'seema', name: 'Seema Banerjee', role: 'Founder & Advisor' },
] as const

export const contact = {
  eyebrow: 'Contact',
  headline: 'Talk to us.',
  lede: 'Clinical partnerships, integration questions, or a look at the platform against your own data.',
  fields: {
    name: 'Your name',
    email: 'Your email',
    country: 'Your country',
    message: 'What would you like to discuss?',
  },
  submit: 'Send',
  success: 'Thank you for your message — we will be in touch.',
  error: 'Please fill in all fields.',
} as const

export const footer = {
  columns: [
    { title: 'Product', items: ['Platform', 'Viewer', 'Integrations'] },
    { title: 'Company', items: ['About us', 'Contact us', 'Careers'] },
  ],
  /** The live site ships "© 2023 AIKalpa. All right reserved." Both fixed. */
  legal: `© ${new Date().getFullYear()} ${brand.name}. All rights reserved.`,
} as const
