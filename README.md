# AIShiro — proposed front end

A rebuild of aishiro.co: React + TypeScript + MUI + Redux Toolkit, dark/light,
with the "Glaucoma Visualizer" turned from a static image into a working
instrument.

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # 440 kB raw / 140 kB gzipped
npm run typecheck
```

---

## 1. What the current site is doing

Pulled from the live `index-BIRP5dyL.js` bundle on aishiro.co, not from memory:

**It carries three different company names.**

| Where | What it says |
| --- | --- |
| `<title>` + `<meta description>` | **ImpactAI** — "AI-powered healthcare platform" |
| Footer copyright | **© 2023 AIKalpa.** "All right reserved." |
| Nav + CTA | **Aishiro** / "Try AIShiro now" |

**The footer ships placeholder text.** Live right now:

> `1234 Progress Lane HealthTech City, Mediland Virtualville, V1R 7U9 HealthTechlandia`

The real address — `Westzeedijk 78C, Rotterdam 3016 AG` — is sitting unused in
the same bundle.

**It's an Anima export from Figma.** Every asset is `c.animaapp.com/...`, a Figma
node id is still in the DOM (`data-model-id="140:539"`), and the layout is pinned
to a 1440 artboard (`absolute w-[1440px] h-[919px]`, `top-[611px] left-[118px]`).
It cannot be genuinely responsive.

**Six unrelated colours**, four font families (Raleway, Archivo, Space Grotesk,
Helvetica), gradient-clipped text on nearly every heading, and `OUR PLATFORM` set
in neon green `#2BFF14` at 128px.

**Typos in production:** "specialist report data **ovrwhelm**", "All **right**
reserved", `© 2023`.

**And the real problem: nothing on it is about ophthalmology.** It is all generic
"Healthcare". The single eye-specific element is one asset tagged
`alt="Glaucoma Visualizer"` — a flat PNG. The one thing that makes AIShiro
AIShiro is a picture.

Their numbers are good, though, and every figure on this rebuild is theirs:
82% cognitive overload · 4.6 min/patient · 7.2 sources/case · 43% of indicators
missed · 22% diagnostic delay · 37% burnout · 18% error rate · $31B market · 74%
ROI.

## 2. The design direction

**Clinical Instrument** — borrowed from ophthalmic hardware and medical journals
rather than from other AI startups.

The palette is derived from the anatomy, not chosen for taste. A fundus
photograph really is amber; the optic disc really is pale bone; retinal vessels
really are oxblood. Using those as the brand palette means the marketing surface
and the product surface agree — and it puts the site somewhere no other AI health
company currently sits. Teal is the one non-anatomical colour, reserved
exclusively for things the machine produced, so a clinician can always separate
observation from inference.

Concretely, against the house style of generated marketing pages:

| The default look | Here |
| --- | --- |
| 16–24px pill radii | **2px.** Measuring hardware has corners |
| Blurred drop shadows | **Hairline borders.** `shadows` is 25×`none` |
| Gradient-clipped headings | Flat colour. One accent, used once |
| Purple → mint gradients | Amber, from the tissue |
| Inter everywhere | Instrument Serif / Archivo / JetBrains Mono |
| Floating orbs, ripples | Nothing floats. `disableRipple` globally |
| Numbers in the body font | Every figure is monospaced, tabular |

MUI is themed hard rather than dressed up — the whole look lives in
`src/theme/`, and the component overrides are what stop it reading as Material.
Archivo is kept deliberately: it's a font the current site already loads.

## 3. The viewer

`#viewer` replaces the static Glaucoma Visualizer. Everything in it is generated
at runtime from one procedural geometry — no stock imagery, no patient data, and
it says so on its face.

**The fundus** (`src/retina/fundus.ts`) is grown, not drawn: four vascular
arcades leaving the nerve head, the two temporal ones bowing around the macula;
recursive bifurcation approximating Murray's law so branches thin believably; a
foveal avascular zone the vessels are genuinely repelled by; an optic disc with a
cup shaped by a per-clock-hour rim profile that violates the ISNT rule
inferiorly; an RNFL wedge defect and a Drance haemorrhage.

**The B-scan** (`src/retina/oct.ts`) is a slice through *the same* geometry —
which is the point. It is not a second picture of the eye, it is the same model
sliced along a different axis:

- drag onto the fovea and the pit appears, because the pit is computed from the
  true 2-D distance to the fovea
- drag onto the nerve head and the cup excavation appears
- **every vessel the scan line crosses on the fundus casts a shadow column in
  the B-scan**, because that is what blood does to the probe beam

Selecting a finding drives the scan line to the slice that demonstrates it. The
specialist shouldn't have to hunt for the evidence behind an assertion.

**Raw ⇄ Analysed** is the argument in miniature. Raw is exactly as hard to read
as it is in clinic. Analysed is the same pixels with the assembling done.

### The measurements are calibrated, not decorative

Three clinical bugs were found and fixed while building this, and they're worth
knowing about because they're the kind of thing that destroys trust in decision
support:

1. **RNFL was being judged against the wrong reference.** RNFL is ~100 µm around
   the nerve head and ~35 µm at the macula — *both normal*. Averaging across the
   whole slice and comparing to the 90 µm peripapillary reference reported
   healthy macular retina as pathological. It now measures only across the
   peripapillary annulus, and reports a dash when the slice misses that ring
   rather than a number judged against a range it doesn't belong to.
2. **The central subfield was reading 240 µm** (below the 250 floor) because it
   was a plain line average. A real central subfield is an *area* mean over a
   1 mm circle, where outer radii dominate because area grows with r. Now
   radius-weighted → 264 µm.
3. **The foveal avascular zone was ~2× too wide**, which widened the pit well
   past where the retina should have recovered parafoveal thickness.

Current output, probed at known depths: peripapillary RNFL **98–108 µm**
(ref 90–120) · central subfield **264 µm** (ref 250–320).

The findings list is a coherent picture on purpose — elevated cup, inferior rim
loss, a matching RNFL wedge, and a disc haemorrhage are the classic
early-glaucoma constellation. Nothing in it contradicts anything else.

## 4. Structure

```
src/
  theme/        tokens.ts — palette derived from ophthalmic imaging
                index.ts  — createTheme + the component overrides
  store/        RTK: themeSlice (persisted), viewerSlice
  retina/       fundus.ts     geometry: arcades, disc, FAZ, wedge
                oct.ts        B-scan model + vessel shadows
                renderFundus  the expensive pass (~9k segments)
                renderOverlay scan line + finding rings (cheap, per-frame)
                renderOct     tissue + speckle + segmentation
  data/         content.ts    all copy, their figures, sourced
                findings.ts   findings derived from the geometry
  components/   ui/ layout/ sections/ viewer/
```

**Performance.** The fundus is drawn once per (eye, size); the scan line and
findings live on a separate canvas so hover never re-grows the vasculature.
Vessel segments are bucketed by y (`yIndex`) so the sweep doesn't walk all ~9,000
of them 60×/second. The geometry is memoised so the hero and the viewer share one
eye. The hero's sweep is a CSS animation, not a redraw loop. Seeded PRNG
throughout — seed 4471 is always the same eye, which is also what lets findings
pin to fixed coordinates.

**Accessibility.** The fundus is a real `role="slider"` — the scan line is
reachable by keyboard (arrows, shift for coarse, home/end). Findings are real
buttons with `aria-pressed`. Annotation labels are DOM, not `fillText`, so
they're crisp at any DPR and legible to a screen reader. `prefers-reduced-motion`
stops the sweep. Focus is a visible instrument bracket.

**Honesty.** The study is labelled `SYNTHETIC STUDY` in the chrome and explained
under the viewer. The contact form has no backend and says so rather than
implying a message was delivered.

## 5. Talking points

- Open on the audit, not the design. *"You're an eye-care company with a
  stock-healthcare website, your footer has a placeholder address, and your
  glaucoma visualizer is a JPEG. I made it real."*
- For the CEO: the site now says ophthalmology in the first half second. The
  headline is built from their own 7.2-sources figure.
- For the CTO (ML): the retina is a generative model with a spatial index, the
  two panels are in physical register via vessel shadowing, and the three
  measurement bugs above are the story — they show the instinct to check a
  number against its reference range instead of shipping a plausible one.
- Vendor-neutrality is in the design: teal means "the model said this", so
  observation and inference are never confusable.
- 440 kB vs their 606 kB, responsive, keyboard-navigable, no Firebase.

## 6. Known gaps

- Contact form is local-only (theirs posts to Firestore; no backend here).
- No admin/leads panel (theirs is PIN-gated).
- Single synthetic study; no worklist, timeline, or report generation.
- Findings are authored data, not model output — the *rendering* is generative,
  the clinical calls are hand-written.
