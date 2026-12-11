# React Migration / Systems Atlas

> Historical migration report. Aperture Lab replaces this visual design and
> adds Motion/Three.js. Use [Studio Delivery](STUDIO-DELIVERY.md),
> [Design](../DESIGN.md) and [README](../README.md) for the current implementation.
> Scores and screenshots below describe the former build only.

## Decision

The owner authorized a React/Vite/TypeScript migration where it provided a
meaningful benefit. The explorer already coordinated project selection, URL
state, filters, remembered technology selections, diagrams, a shared forecast
slider and modal previews through imperative DOM updates. The vanilla version
also duplicated project content for its no-JavaScript fallback. React now owns
those relationships declaratively; strict types and a small reducer enforce
their contracts. The approved visual design remains intact.

This is not a framework-for-effects change. Existing CSS, native disclosures,
select/range/dialog controls, SVG diagrams and Web Animations remain sufficient.
No Tailwind, Motion, UI collection, second animation engine or backend was
added. The production runtime dependencies are only React and React DOM.

## Static Architecture

`src/data/projects.ts` and `src/data/case-notes.ts` supply the explorer, previews,
architecture study and native fallback directory. Project IDs, flow stages,
preview kinds and reducer actions are typed. Technology selection is remembered
per project and never overwritten by hover. State transitions are unit-tested.

The build compiles the client, renders the same React tree into `dist/index.html`,
copies unchanged original assets, adds `.nojekyll`, and verifies the result.
`hydrateRoot` attaches interactions to that HTML. The build-time server bundle
stays in `.prerender/`, outside the published output. No Node process or backend
is required by visitors or GitHub Pages.

The initial render deliberately avoids browser-only state. URL restoration,
theme labels, media queries and enhancement occur after hydration. Effects
clean up listeners, observers, timers and animations. Hero motion stops when
offscreen or the document is hidden, and reduced motion suppresses it.

Ordinary project cross-links commit selection before focusing the case heading
and scrolling. Modified clicks preserve real anchor behavior. Native dialogs
restore opener focus. Shared static insertion preserves literal dollar tokens
instead of interpreting them as replacement patterns.

## Preserved Contract

- Public URL: `https://gautax.github.io/yahya-portfolio/`.
- Vite base: `/yahya-portfolio/`; application bundles use `bundles/`.
- All 12 original asset paths and bytes, including both CVs and original PNGs.
- All six repositories, weather article, both demo videos and external profiles.
- Email, GitHub, LinkedIn, Medium, Upwork, education and research information.
- Themes, mobile navigation, architecture/stack interaction, forecast, previews,
  engineering notes, clipboard feedback, print and reduced-motion fallbacks.
- Static initial case plus all other summaries and source links without JavaScript.

An immutable baseline fixture checks project facts and original asset hashes.
The production verifier also parses HTML and checks professional section text,
IDs, public metadata, local resource paths and original links. No CV was edited.

## Verification

- A clean `npm ci --ignore-scripts` succeeded from the pinned lockfile.
- Strict TypeScript and 20 unit/preservation/deployment/rendering tests passed.
- The production build and static-output verifier passed.
- The development smoke test passed for pre-rendered content, the transformed
  React entry and an original PDF under the actual Pages subpath.
- Both full and production-only dependency audits reported no known
  vulnerabilities at verification; this is not a permanent security guarantee.
- [Engineering Review](REACT-ENGINEERING-REVIEW.md) independently reviewed SSR,
  state, focus, cleanup and deployment boundaries. Both identified issues were
  fixed and regression-tested; browser confirmation is recorded in React QA.

The final frozen production run passed **173 checks, 0 failures**, with **82
screenshots** at 360, 390, 768, 1024, 1440 and 1920px. Source/assets were hashed
before and after with no changes. Tests cover all projects and technologies,
exact destinations, downloads, keyboard interactions, focus restoration,
same-project cross-links, themes, history/deep links, reduced motion, print,
no JavaScript and a blocked production entry. No unexpected console warnings,
hydration diagnostics, exceptions, failed requests or HTTP errors were found.
See [React QA](QA-REACT.md) for exact coverage, expected blocked requests and
the narrow capture-only treatment of the fixed header.

Final run: `2026-12-11T09-11-26-505Z-react-visual-final`.
The earlier frozen 173-pass run also passed; a visual review then prompted the
360px label-padding correction and this complete rerun. A separate narrow-screen
preflight confirmed one-line labels, equal glyph positions and zero overflow.

Screenshots were inspected at all six viewport widths, including the first
screen, project evidence, capabilities, background, contact and dark previews.
The editorial identity, restrained color system and actual evidence remain
consistent. The narrow-screen refinement aligns the architecture without
shrinking text. [Before/after gallery](../qa/artifacts/react-review/index.html),
[desktop](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-viewport.png),
[mobile](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-viewport.png).

## Lighthouse

Official Lighthouse 13.8.0, Node 24.22.3, installed Chrome 159.0.8154.58.
Fresh headless navigation audits of the final built Pages-subpath preview,
using standard mobile emulation and desktop preset, after the QA browser
closed. Other local portfolio tabs were blanked to avoid competing animation.
No audits within the four reported categories were skipped; no custom throttling or reduced-motion
override was supplied. Both reports have no run warnings or runtime errors.

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

| Profile | FCP | LCP | Total Blocking Time | CLS |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 0.8s | 0.8s | 40ms | 0.026 |
| Desktop | 0.2s | 0.2s | 0ms | 0.001 |

Reports: [mobile HTML](../qa/artifacts/react-review/lighthouse-mobile.report.html),
[desktop HTML](../qa/artifacts/react-review/lighthouse-desktop.report.html).
Matching `.report.json` files retain configuration and raw measurements.
These are local lab results with normal run-to-run variation, not field or
GitHub Pages production guarantees. Earlier vanilla scores remain historical.
The client entry is 276.69kB raw / 85.82kB gzip; CSS is 38.74kB / 8.34kB gzip,
as measured by Vite. These bundle sizes exclude images and fonts.

## Hosting And Approval

The prepared workflow is manual-only, with publishing false by default. Both
artifact upload and deployment require explicit confirmation in the original
repository. Only deployment receives Pages write permissions; all official
actions use reviewed commit pins. There is no push-triggered publication.

Do not place the unbuilt Vite source onto the old branch-based Pages source.
That path can publish independently of this workflow. After owner approval,
verify the Pages source and switch it to GitHub Actions if necessary before the
migrated entry reaches the previously published location. Full instructions:
[Migration And Deployment](MIGRATION-DEPLOYMENT.md).

Nothing was pushed, published or remotely configured. This supplied folder has
no Git metadata, so there is no Git diff, branch or commit. Workflow checks are
structural; an actual GitHub runner/deployment has intentionally not been run.

## Changes And Recovery

Added typed app components/data/state/hooks, React hydration and build-time
rendering entries, Vite/TypeScript configuration, pinned npm manifest/lockfile,
static build/verifier helpers, unit/preservation fixtures, a portable production
browser runner, approval-gated Pages workflow and migration documentation.
Updated `index.html`, README, design/progress documentation. Existing styles
remain with one mobile label-padding refinement to align the three architecture
glyphs at 360px without shrinking the type. All original assets remain;
four unused vanilla controllers/data modules were
removed after archiving, not retained as a competing implementation.

Pre-migration archive:
`C:/Users/pc/.codex/tools/frontend-engineering/react-migration-baseline/systems-atlas-vanilla.zip`.
The original pre-redesign source and screenshots also remain in the personal
`frontend-engineering/portfolio-baseline/` directory. No history was rewritten.

## Limits

React adds a production client payload compared with the earlier vanilla build;
the decision favors stronger content/state maintenance while retaining static
content and measuring the final browser experience. No claim of faster runtime
is made solely because of the migration.

Without JavaScript, a query such as `?project=weather` cannot select the dynamic
panel: the default case and native directory remain available. Browser QA uses
installed Chrome at responsive widths, not physical-device or full cross-browser
certification. Automated accessibility checks are not assistive-technology
certification. External destination preservation is not proof of remote service
availability or video playback. Project backends and AI models are not run.

The earlier [recruiter/CV review](RECRUITER-REVIEW.md) also flagged owner decisions
that this migration intentionally does not invent: both downloaded CVs report
43 features and evaluation numbers that are not established for the published
42-input weather application, and the PDFs contain different phone numbers.
Reconcile those documents before publication; both downloads remain unchanged
as requested. Team-project personal contributions and optional credential links
also require owner evidence rather than inferred claims.
