# Yahya Menkari / Systems Atlas

A React, Vite and TypeScript portfolio for AI, machine learning, intelligent
automation and data engineering. Production is pre-rendered static HTML plus
client-side interactions: no backend, API keys, paid services or runtime CDN
dependencies. The Systems Atlas design and all existing professional content
and assets are preserved.

## Run Locally

Use Node 24 (the CI version) and npm. From this directory:

```powershell
npm ci --ignore-scripts
npm run dev
```

Open [the development site](http://127.0.0.1:5173/yahya-portfolio/).
If the port is occupied, use `npm run dev -- --port 5174` and the same subpath.
Do not open the source `index.html` directly or use the former Python preview.

To inspect the production build:

```powershell
npm run check
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4173/yahya-portfolio/).
Only `dist/` is deployable. Building renders the full initial page and all six
project summaries into HTML, then verifies links, paths, professional text and
the exact bytes of all 12 original assets. JavaScript enhances that HTML.

## Structure

- `src/App.tsx`: hydration-safe page composition and project URL navigation.
- `src/components/`: header, architecture study, explorer, previews and profile.
- `src/data/`: typed project facts, stack explanations and engineering notes.
- `src/state/explorer.ts`: project/filter/technology/forecast state transitions.
- `src/hooks/`: media queries and reduced-motion-aware page animation.
- `src/config.ts`: preserved public URL and GitHub Pages base path.
- `styles.css`: the existing design system, both themes, responsive and print.
- `index.html`: Vite entry, metadata and early theme preference.
- `scripts/`: static rendering, production verification and development smoke test.
- `assets/`: unchanged originals, CVs, optimized WebP copies and licensed fonts.
- `tests/`: unit, deployment, preservation and real-browser regression checks.
- `.github/workflows/pages.yml`: manual, approval-gated static Pages deployment.
- `docs/`: project sources, migration/deployment instructions and QA evidence.

The unused vanilla controllers were removed after archiving the full previous
version. There is one active project-data source; HTML fallbacks are generated
from it rather than maintained separately.

## Editing Content

Edit project facts in `src/data/projects.ts`, decisions and studies in
`src/data/case-notes.ts`, and professional sections in the relevant components.
Types enforce project identities and valid architecture stages. The immutable
`tests/fixtures/portfolio-baseline.json` detects accidental content or asset
loss; change that baseline only when deliberately approving a factual update.

The default case is outreach. `?project=weather#projects` selects another case
after hydration. With JavaScript unavailable, the default case and a native
disclosure directory retain all six summaries and source links.

Forecast values are a published repository sample, not live weather or accuracy
measurements. Medical examples are unvalidated prototypes. Routing diagrams
are source-derived studies, not recorded AI executions. Source boundaries are
documented in [Project Facts](docs/PROJECT-FACTS.md).

## Verification

```powershell
npm run check
npm run build
npm run verify:dist
node scripts/smoke-development.mjs
npm run test:e2e -- --label=review
```

Run browser QA against the built preview, while leaving application source and
assets unchanged. It uses the pinned free `playwright-core` dependency and an
installed Chrome; it does not download a browser. Override
`PORTFOLIO_QA_CHROME` for a different executable and `PORTFOLIO_QA_URL` for a
different preview port. See [React QA](docs/QA-REACT.md) for coverage and limits.
Screenshots/results are local, ignored artifacts in `qa/artifacts/`.

## GitHub Pages

The public address remains
[gautax.github.io/yahya-portfolio](https://gautax.github.io/yahya-portfolio/).
Vite uses `/yahya-portfolio/`; both original PDF URLs and all PNG URLs remain
unchanged. Static hosting is still free and needs no application server.

**Do not publish before owner approval.** The prepared workflow has no push
trigger. Upload/deployment require an explicit manual confirmation and the
original repository. Do not upload the unbuilt Vite entry to an existing
branch-based Pages source: it can publish independently of this workflow.
Follow [Migration And Deployment](docs/MIGRATION-DEPLOYMENT.md) only after
approval. Do not follow the older build-free deployment notes.

This supplied folder has no Git metadata. No repository was initialized, no
commit or push was made, no workflow was dispatched, and no public deployment
or repository-setting change was performed.

## Assets And History

Both CV PDFs and original PNGs are retained byte-for-byte. WebP images are
optimized derivatives of existing assets, not fabricated project screenshots.
Space Grotesk and IBM Plex Mono are self-hosted; their SIL Open Font License
files remain in `assets/fonts/`.

The previous vanilla delivery is documented in `docs/DELIVERY.md` and the
historical section of `PROGRESS.md`. Current migration rationale and evidence
are summarized in [React Migration](docs/REACT-MIGRATION.md).
