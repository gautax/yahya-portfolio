# Yahya Menkari / Electric Index

An expressive, work-first AI engineering portfolio. Six source-grounded project
prints form an inline, physical project playground and asymmetric gallery.
Matter.js handles the cards; a quiet React Bits Dot Grid responds to the pointer.
Moss/lime accents replace the saturated red. Visible project prints unfold into
their case studies using native shared-element transitions, with instant fallbacks.

React, Vite and TypeScript produce prerendered static HTML. No backend, API
keys, paid service, runtime CDN, analytics or remote AI call.

## Run Locally

Use Node 24 (the CI version) and npm:

```powershell
npm ci --ignore-scripts
npm run dev
```

Development: http://127.0.0.1:5173/yahya-portfolio/

```powershell
npm run check
npm run build
npm run preview
```

Production preview: http://127.0.0.1:4173/yahya-portfolio/
Use `-- --port 4174` when necessary, retaining the subpath. Only `dist/` is
deployable. The source HTML and `.prerender/` are not production servers.

## Experience And Source

- `src/field/Header.tsx`: personal signature, navigation, themes and mobile menu.
- `Hero.tsx`: authored headline, inline project cards and shared motion control.
- `ProjectArtwork.tsx`: six source-based prints, including the owner-supplied
  outreach architecture diagram and all 24 repository forecast values.
- `src/components/ProjectPreview.tsx`: the supplied outreach data-flow image,
  forecast controls and source-based project diagrams, with expandable previews.
- `ProjectPoster.tsx`: clean artwork presentation for the project gallery.
- `Work.tsx`: asymmetric project gallery, filters and native static disclosures.
- `Workbench.tsx`: server-rendered cards, lazy-loaded physics, mouse/touch-grip
  and keyboard movement, reset, pause and case navigation. Offscreen, hidden and
  modal-covered physics stop; gentle home anchors keep all six cards visible.
- `AmbientGrid.tsx`: theme-aware React Bits background with a static fallback.
- `src/studio/Work.tsx`: shared native case studies, source links and fallbacks.
- `src/components/`: common previews, icons, professional profile and contacts.
- `src/data/`: immutable typed project facts, stack explanations and notes.
- `src/state/explorer.ts`: tested project/filter/tool/forecast transitions.
- `src/hooks/useProjectTransition.ts`: interruptible native snapshot transitions,
  reduced-motion/unsupported-browser fallbacks and cleanup.
- `styles.css`: Electric Index typography, palette, responsive/theme/print rules.
- `tests/field-qa.cjs`: current production Playwright suite.
- `scripts/`: static rendering, preservation checks and historical capture tools.

Edit facts in `src/data/projects.ts` and notes in `src/data/case-notes.ts`.
`?project=weather#projects` opens a study after hydration. Technology explanations
remain selected on click and remembered per project; hover never replaces them.
Both CVs, six projects, professional information and all destinations survive.

No-JavaScript and blocked-entry states retain project summaries, source links,
artwork and native disclosures. Reduced motion removes continuous animation
and starts the inline cards paused while preserving manipulation. Touch swipes
over artwork scroll normally; grips move cards. Forecasts are a published
sample, not live weather or final-app accuracy proof. Medical projects remain
unvalidated prototypes. See [Project Facts](docs/PROJECT-FACTS.md).

## Verification

```powershell
npm run check
npm run build
npm run verify:dist
node scripts/smoke-development.mjs
npm run preview
# In another terminal, with source/assets/config/tests unchanged:
npm run test:e2e
node tests/lime-qa.cjs
node tests/release-qa.cjs
npm audit
```

The current suite uses free `playwright-core` with installed Chrome. Set
`PORTFOLIO_QA_CHROME` or `PORTFOLIO_QA_URL` to override their defaults. No browser
download or extra pixel-parser dependency is needed. Results, source hashes and
screenshots are ignored local artifacts in `qa/artifacts/electric-index/`.
The older `portfolio-qa.cjs` and `studio-qa.cjs` document previous designs.

The build verifies original professional text, source links, Pages paths and
exact bytes of all 12 original assets, including both CVs. Bricolage Grotesque
and Manrope are self-hosted with OFL notices. Magic UI adaptations and runtime
library credits, including Matter.js and React Bits' MIT + Commons Clause
notice, are in `assets/licenses/`. The historical
Three.js concept/source assets are retained, but no Three.js scene is included
in this production module graph.

## Recovery And Publication

Public URL: https://gautax.github.io/yahya-portfolio/
Vite base: `/yahya-portfolio/`. All original PDF/PNG URLs are unchanged.

Git preserves Systems Atlas at `5c492c6` (`baseline/systems-atlas-react`) and
Aperture Lab at `1c3c217` (`baseline/aperture-lab`).
`baseline/electric-index` protects the liked version
at `0fba9c9`. `baseline/inline-projects` protects `d4a8a3c`; current work is
`release/portfolio-2026`. Remote `origin` is the original GitHub repository.
The previously published source is protected at `c431e52` with rollback tag
`backup/pre-react-c431e52`. Existing Git history is retained, without force-push.

**No deployment before explicit owner approval.** The Pages workflow remains
manual-only with a false-by-default approval input and repository guard.
The owner approved this release after the final diagrams/headings refinement.
See [Release](docs/RELEASE-2026.md); future deployments still require approval.
Branch-based Pages can publish independently: never push the unbuilt Vite entry
to a published branch/folder. Follow [Deployment](docs/MIGRATION-DEPLOYMENT.md)
only after approval.

Current visual system: [Design](DESIGN.md). Final release:
[Release](docs/RELEASE-2026.md). Previous refinement evidence:
[Lime Refinement](docs/LIME-REFINEMENT.md). [Inline Refinement](docs/INLINE-REFINEMENT.md)
and [Electric Index](docs/ELECTRIC-INDEX.md)
record the pre-refinement baselines. Earlier studio/migration reports are
historical and their scores/screenshots do not describe the current build.
