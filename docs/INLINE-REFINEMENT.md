# Inline Project Playground

## Scope

Refinement of the owner-liked Electric Index, not another visual redesign.
The former version is protected at `0fba9c9` / `baseline/electric-index`.
Work is isolated on `refine/inline-projects`. No public deployment or push.

- Removed X-ray controls, state, overlay markup, observers and unused styling.
- Replaced the opening reel and Play modal with six physical cards directly
  in the homepage. No activation button is required to see or move the cards.
- Retained Matter.js collisions, dragging, keyboard movement, reset, pause and
  real case-study links. Gentle home constraints keep every project discoverable.
- On phones, artwork preserves vertical swiping; a dedicated grip moves a card.
- Static and enhanced cards use the same CSS grid and geometry. Physics applies
  transforms only, avoiding layout jumps or per-frame layout measurements.
- Added the actual React Bits Dot Grid implementation, inspected in its live
  demo and upstream source. Muted gray dots respond subtly with the brand red.
  No intro burst, click shockwaves, neon or continuous idle rendering.
- Static dots paint immediately. Fine-pointer movement progressively loads the
  optional WebGL component; touch-only devices retain the quiet static texture.
  This avoids paying shader startup cost before any pointer interaction.
- Reduced motion, missing JavaScript/chunks/WebGL and lost context all have
  usable still fallbacks. The shared pause button stops background response too.

Case-study stacks, click-locked explanations, forecasts, filters, article/video
links, CVs, professional profile and contact destinations remain unchanged.
Offscreen, hidden, paused, sleeping and modal-covered physics stops rendering.

## Dependencies And License

No new npm dependency, backend, service, API key or runtime CDN was added.
React Bits is vendored as part of this website under its current MIT + Commons
Clause terms, not distributed as a standalone component pack. Full notice:
`assets/licenses/REACT-BITS.txt`. Local adaptations add ready/fallback state,
hidden-document guards and context-loss fallback; strict TypeScript declarations
describe the upstream JSX API without weakening the application's type checks.

Upstream demo: https://reactbits.dev/backgrounds/dot-grid
Source: https://github.com/DavidHDev/react-bits/tree/main/src/content/Backgrounds/DotGrid

## Verification

Run on the built static site, not a framework placeholder:

```powershell
npm run check
npm run build
npm run verify:dist
npm run preview
npm run test:e2e
node tests/inline-audit.cjs
```

Strict types and all 20 unit/deployment/preservation/render tests pass. The
production build verifies the unchanged Pages base, exact professional text,
source URLs and all 12 original asset hashes, including both PDFs.

Current frozen browser run and screenshots:
`qa/artifacts/electric-index/2026-12-11T22-40-19-781Z-qa/`.
All 104 checks pass, with 72 screenshots at 360, 390, 768, 1024, 1440 and
1920px. Real CDP touch swipes verify page scrolling over artwork and card
dragging through the grip. WebGL pixel, pointer-response, idle, pause and
context-loss checks pass. No console/hydration or unexpected network errors.
Supplemental layout, axe and optional-chunk fallback checks:
`qa/artifacts/inline-refinement/accessibility-layout-fallback.json`.
All 16 results pass, including eight layout widths down to 320px, six axe
scans with no automated violations and both optional-chunk failure fallbacks.
Impeccable's changed-file detector returns no findings.

Fresh Lighthouse on this built revision, with WebGL enabled in Chrome:

| Mode | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | 97 | 100 | 100 | 100 | 0.9s | 200ms | 0.002 |
| Desktop | 100 | 100 | 100 | 100 | 0.3s | 30ms | 0.001 |

Reports: `qa/artifacts/inline-refinement/lighthouse-{mobile,desktop}.report.html`.
Normal-motion opening captures: `desktop.png` and `mobile.png` in that folder.
The review index includes the previous version beside the current screenshots.
Audit scripts are reproducible; browser screenshots, source hashes and raw
reports remain ignored local evidence, not deployed site assets.

The earlier `docs/ELECTRIC-INDEX.md` describes the pre-refinement baseline.
These are local laboratory checks, not physical-device coverage, field Core
Web Vitals or an accessibility certification.

## Preview And Hosting

- Production preview: http://127.0.0.1:4173/yahya-portfolio/
- Development: http://127.0.0.1:5173/yahya-portfolio/
- Local visual review: http://127.0.0.1:8765/qa/artifacts/inline-refinement/
- Public URL remains https://gautax.github.io/yahya-portfolio/
- Only `dist/` is deployable. The manual, false-by-default approval workflow
  and repository guard are untouched. No deployment is authorized.
