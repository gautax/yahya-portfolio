# Yahya Menkari / Aperture Lab

A personal AI engineering portfolio, art-directed as a research laboratory and
product studio. React, Vite and TypeScript produce pre-rendered static HTML;
Motion and a lazy-loaded Three.js scene enhance it. No backend, API keys, paid
services, runtime CDN, analytics or embedded third-party trackers.

## Local Preview

Use Node 24 (the CI version) and npm:

```powershell
npm ci --ignore-scripts
npm run dev
```

Open [the development site](http://127.0.0.1:5173/yahya-portfolio/).
For the actual production build:

```powershell
npm run check
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4173/yahya-portfolio/).
Use `-- --port 4174` or another free port when necessary, retaining the subpath.
Do not open the source HTML directly or deploy the source folder. Only `dist/`
is deployable; `.prerender/` is a build-time helper, not a production server.

## Experience

- Full-bleed interactive material study: Automate, Predict and Retrieve connect
  three actual projects to different physical forms. The forecast ribbon uses
  the repository's sample values; the other forms are architectural metaphors,
  not live AI output. Drag or use arrow keys to rotate; pause is always available.
  Touch and data-saving devices activate 3D on demand. Lighting is precomputed
  locally, not filtered on each visitor's GPU.
- Product chapters for outreach and forecasting, using actual project evidence.
  Four additional projects form a flowing, keyboard-accessible work index.
- Full-screen, directly linkable case studies with source links, engineering
  decisions, previews and click-locked technology explanations. Animated curved
  connections show which architecture stages each technology serves.
- Both CV downloads, professional experience, education, skills, languages,
  contact details, GitHub, LinkedIn, Medium and Upwork remain available.
- Reduced-motion, no-WebGL, no-JavaScript and blocked-entry alternatives. Static
  HTML contains all six project summaries and source links in native disclosures.

## Source Map

- `src/App.tsx`: hydration-safe composition, URL history and modal focus.
- `src/studio/`: brand, header, hero, project chapters, case studies and adapted
  Motion Primitives / Magic UI interactions.
- `src/components/IntelligenceScene.tsx`: disposable Three.js scene, off-axis
  framing, keyboard/pointer controls, visibility and reduced-motion handling.
- `src/components/`: shared icons, project previews, profile and contact content.
- `src/data/`: unchanged typed facts, technical explanations and engineering notes.
- `src/state/explorer.ts`: tested project/filter/tool/forecast transitions.
- `src/concepts/`: three rendered design studies, available only in development
  via `?concept=aperture`, `?concept=research` or `?concept=signal`.
- `styles.css`: Aperture typography, full-width chapters, themes and breakpoints.
- `scripts/`: build-time rendering, static verification and capture utilities.
- `tests/studio-qa.cjs`: current production Playwright and pixel-validation suite.
- `tests/fixtures/portfolio-baseline.json`: immutable factual/asset preservation
  baseline. Change it only for a deliberately approved factual update.

Project facts belong in `src/data/projects.ts`; research notes belong in
`src/data/case-notes.ts`. A URL such as `?project=weather#projects` opens that
study after hydration. Hover never changes a selected study or technology.
Forecast values are a published sample, not current weather or accuracy proof.
Medical examples remain unvalidated prototypes. See [Project Facts](docs/PROJECT-FACTS.md).

## Verification

```powershell
npm run check
npm run build
npm run verify:dist
node scripts/smoke-development.mjs
npm run preview
# In another terminal, with application files unchanged:
npm run test:e2e
npm audit
```

Browser QA uses the pinned free `playwright-core` and an installed Chrome, not a
downloaded browser. Set `PORTFOLIO_QA_CHROME` for another executable and
`PORTFOLIO_QA_URL` for another preview port. PNG inspection uses an existing
`pngjs`; set `PORTFOLIO_QA_PNGJS` to its module directory outside the bundled
desktop runtime. Screenshots/results are ignored local artifacts in
`qa/artifacts/lab-studio/`. The older `tests/portfolio-qa.cjs` and old QA reports
document the previous design and are not the current acceptance suite.

The build checks the Pages base, professional content, project links and exact
bytes of all 12 original assets, including both CVs. Component credits are in
`assets/licenses/COMPONENTS.txt`. Manrope and Instrument Serif are self-hosted
under their supplied SIL Open Font Licenses; original fonts/assets are retained.

## Publication And Recovery

The public address remains
[gautax.github.io/yahya-portfolio](https://gautax.github.io/yahya-portfolio/).
Vite's base remains `/yahya-portfolio/`. Both original PDF and PNG URLs remain
unchanged. Hosting is still free and static.

**No public deployment before explicit owner approval.** The Pages workflow is
manual-only, with a false-by-default approval checkbox and repository guard.
Branch-based Pages can publish independently of that guard: never push the raw
Vite entry to an existing published branch/folder. Follow
[Migration And Deployment](docs/MIGRATION-DEPLOYMENT.md) only after approval.

The supplied folder originally had no Git metadata. At the owner's request,
the complete incumbent was protected locally in commit `5c492c6`, tagged
`baseline/systems-atlas-react`. Redesign work is on `design/lab-studio`; `main`
retains the baseline. No remote was configured, no push/workflow was run and no
Pages settings were changed. Do not discard either version to switch designs.

Current direction: [Design System](DESIGN.md). Concept comparisons and component
research: [Visual Exploration](docs/STUDIO-EXPLORATION.md). Current delivery and
evidence: [Studio Delivery](docs/STUDIO-DELIVERY.md). Earlier Systems Atlas and
migration reports are historical, not claims about the current build.
