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
  address: 'Westzeedijk 78C, Rotterdam 3016 AG, The Netherlands',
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

export const platform = {
  eyebrow: 'The platform',
  headline: 'Vendor-neutral,\nby construction.',
  lede:
    'AIShiro does not ask a hospital to replace anything. It reads the devices and record systems already installed, and returns its work to the same places clinicians already look.',
  /** Reframed from the live site's four cards, made specific to eye care. */
  capabilities: [
    {
      key: 'reporting',
      title: 'Reporting and diagnostics',
      detail:
        'Purpose-built for ophthalmic reporting rather than adapted from general radiology — the model reads OCT, fundus and fields in the terms an eye clinic uses.',
    },
    {
      key: 'silos',
      title: 'No isolated silos',
      detail:
        'Imaging from one vendor, records from another, fields from a third. AIShiro reads across all of them without asking the hospital to standardise first.',
    },
    {
      key: 'overload',
      title: 'Load, not volume',
      detail:
        'The aim is not more analysis. It is less to hold in your head: prior comparison already done, change already surfaced, normal already dismissed.',
    },
    {
      key: 'intervention',
      title: 'Earlier intervention',
      detail:
        'Progression is a trend, not a snapshot. Findings are tracked against the patient’s own history so a slow change is visible before it is a loss.',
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
