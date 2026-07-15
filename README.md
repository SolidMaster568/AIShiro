# AIShiro

Front end for AIShiro — a vendor-neutral clinical decision support platform for
ophthalmology.

AIShiro integrates with existing hospital systems to consolidate and analyse
multi-modal imaging, clinical notes and patient histories, reducing the cognitive
burden on specialists so they spend less time reviewing data and more time with
the patient.

This repository contains the marketing site and an interactive viewer that
renders a synthetic glaucoma study — a colour fundus and a linked OCT B-scan —
entirely in the browser.

## Stack

| Layer | |
| --- | --- |
| Framework | React 18, TypeScript 5.6 |
| Build | Vite 5 |
| UI | MUI 6 with a custom theme, Emotion |
| State | Redux Toolkit 2, React Redux 9 |
| Fonts | Fontsource (self-hosted) |
| Graphics | Canvas 2D |

No backend. No runtime dependency on any external host.

## Getting started

Requires Node 20+.

```bash
npm install
npm run dev
```

The dev server runs at http://127.0.0.1:5173.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Type check without emitting |

## Structure

```
src/
  theme/
    tokens.ts        Palette, type, radii, motion
    index.ts         createTheme() and MUI component overrides
  store/
    index.ts         Store, typed hooks
    themeSlice.ts    Colour mode (persisted to localStorage)
    viewerSlice.ts   Viewer state: eye, scan position, findings
  retina/
    fundus.ts        Fundus geometry — vasculature, disc, macula
    oct.ts           B-scan model derived from the fundus geometry
    renderFundus.ts  Fundus raster pass
    renderOverlay.ts Scan line and finding annotations
    renderOct.ts     B-scan tissue and segmentation passes
    rng.ts           Seeded PRNG and easing helpers
    canvas.ts        DPR-aware canvas setup
  data/
    content.ts       All site copy
    findings.ts      Findings for the demo study
  components/
    ui/              Section, Segmented, Wordmark
    layout/          Nav, Footer
    sections/        Hero, Problem, Flow, Platform, Company, Contact
    viewer/          GlaucomaViewer, FundusPanel, OctPanel, FindingsPanel
  hooks/
    useElementSize.ts
```

## Theme

The design system lives entirely in `src/theme/`. `createAppTheme(mode)` returns
a MUI theme for `'dark'` or `'light'`; the mode is held in Redux and persisted.

The palette is derived from ophthalmic imaging — amber for retinal tissue, bone
for the optic disc, oxblood for vasculature — so the marketing surface and the
product surface use the same vocabulary. Teal is reserved exclusively for
machine-generated output (segmentation, overlays, confidence), which keeps
observation and inference visually distinct throughout.

Custom typography variants (`display`, `mono`, `label`, `readout`) and a custom
`instrument` palette key are added via module augmentation, so they are typed at
call sites.

## State

Two slices:

- **`themeSlice`** — colour mode, initialised from `localStorage` and falling
  back to `prefers-color-scheme`.
- **`viewerSlice`** — the viewer's eye (`OD`/`OS`), analysis mode
  (`raw`/`analyzed`), normalised scan-line position, and the active and hovered
  findings. Hover and selection are kept separate so hover never clears a
  selection.

Use `useAppSelector` / `useAppDispatch` from `src/store` rather than the untyped
React Redux hooks.

## The viewer

Both panels are generated at runtime from a single procedural geometry; there is
no imagery in the repository and no patient data of any kind.

`buildFundus(eye, seed)` produces the anatomy: four vascular arcades leaving the
optic nerve head, recursive bifurcation, a foveal avascular zone the vasculature
avoids, and an optic disc whose cup is shaped by a per-clock-hour rim profile.
`buildOct(geo, scanY)` slices that same geometry, which is what keeps the two
panels in register — move the scan line onto the fovea and the foveal pit
appears; every vessel the line crosses on the fundus casts a shadow column in the
B-scan.

Clinical measurements are computed against their correct reference ranges.
Peripapillary RNFL is measured only across the peripapillary annulus and reports
no value when a slice misses that ring; central subfield thickness is a
radius-weighted mean over the central 1 mm. Current output: RNFL 98–108 µm
(reference 90–120), central subfield 264 µm (reference 250–320).

### Performance

- The fundus raster (~9,000 segments) redraws only when the eye or the canvas
  size changes. Annotations live on a separate canvas so pointer movement never
  re-rasterises the anatomy.
- Vessel segments are bucketed by vertical position (`yIndex`) so the scan line
  resolves the vessels it crosses without walking the full set each frame.
- Geometry is memoised per eye and shared between the hero and the viewer.
- The hero's scan animation is CSS, not a redraw loop.
- The PRNG is seeded, so a given seed always produces the same eye.

### Accessibility

- The fundus is exposed as a `role="slider"`: the scan line is operable by
  keyboard (arrows, `Shift` for coarse steps, `Home`/`End`).
- Findings are buttons with `aria-pressed`; annotation labels are DOM rather than
  canvas text, so they scale with DPR and are available to assistive technology.
- `prefers-reduced-motion` disables the sweep animation.

## Notes

- The demo study is synthetic and labelled as such in the UI. It is not derived
  from a real patient.
- Findings are authored data. The rendering is generative; the clinical calls are
  not model output.
- The contact form validates and confirms locally. There is no backend, and the
  form says so rather than implying delivery.
