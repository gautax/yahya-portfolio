# Aperture Lab / Delivery

> Historical. The owner rejected this visual direction; Electric Index now
> replaces it. Use [current delivery](ELECTRIC-INDEX.md), [Design](../DESIGN.md)
> and [README](../README.md). All metrics below belong to the previous build.

## Result

A complete replacement of the Systems Atlas presentation. Selected Aperture
Lab after rendering and inspecting three concepts, not after choosing from
written descriptions. The new opening combines a personal byline, humane
typography and a physical interactive AI study. Six projects are explored as
product chapters and focused case studies, not through a dashboard selector.

Preview: http://127.0.0.1:4173/yahya-portfolio/

Local visual gallery: `qa/artifacts/lab-studio/review/index.html`, also served at
http://127.0.0.1:8765/qa/artifacts/lab-studio/review/index.html while the local
artifact server is running. It includes desktop/mobile before-and-after,
all three concepts, full pages, product chapters, all six widths and audit links.
These ignored artifacts are not shipped in the production build.

## Design Decisions

- Replace the large-name/diagram opening with an unframed reflective material
  study. Three deliberate modes connect to outreach, forecasting and retrieval;
  the forecast shape uses the real repository sample. Metaphors are not passed
  off as model inference or live processing.
- Establish a personal orbital mark, Manrope and Instrument Serif, icy silver
  and a restrained cobalt chapter. No monospace labels, neon field or metric
  dashboard. The person's name/portrait remains visible immediately.
- Alternate pacing: pale outreach product composition, dark interactive forecast,
  flowing additional-project index, cobalt capability disclosures, white
  portrait/timeline and quiet dark contact. Product evidence leads each chapter.
- Use actual n8n imagery, the published 24-hour sample, existing project recordings
  and source-derived architectures. Never fabricate a product screenshot,
  medical response, client, testimonial or business-impact number.
- Keep case and technology selections click-locked. Measured curved connections
  identify each technology's role; readable HTML explanations stay selected.
  Native dialogs provide focus, Escape and URL-history behavior.

Research and rendered concept comparison: [Visual Exploration](STUDIO-EXPLORATION.md).
System, motion and truth boundaries: [Design](../DESIGN.md).
Component licenses: `assets/licenses/COMPONENTS.txt`.
Complete runtime notices: `assets/licenses/RUNTIME.txt`. The final post-QA build
only adds these notices; application bundles and visual assets are unchanged.

## Verification

- Strict TypeScript and all 20 unit/preservation/deployment/render tests pass.
- Production rendering/verifier and the independent development HTTP smoke pass.
- Final frozen Playwright run: **114 passed, 0 failed; 67 screenshots**.
  Run: `2026-12-11T12-58-59-960Z-qa` under `qa/artifacts/lab-studio/`.
- Six widths: 360, 390, 768, 1024, 1440 and 1920. All projects and technologies,
  filters, nested previews, forecast sample, themes, downloads, destinations,
  keyboard focus, repeated browser history and static alternatives exercised.
- Real canvas pixels, framing, movement, pause and pointer/keyboard rotation
  verified. Additional touch, data-saving and invalid-lighting cases pass.
- No unexpected console/hydration, exception, HTTP or request failures. Exact
  professional section text and all 12 original asset hashes remain unchanged.
- Full npm audit reports **0 vulnerabilities**. Git diff whitespace check passes.

Fresh Lighthouse 13.8.0 on the final production build, with isolated Chrome
159.0.8154.58, default simulated throttling and normal GPU acceleration:

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 99 | 100 | 100 | 100 |
| Desktop | 94 | 100 | 100 | 100 |

Mobile: FCP 0.8s, LCP 2.0s, TBT 20ms, CLS 0.012. Desktop: FCP 0.2s,
LCP 0.7s, TBT 190ms, CLS 0. Reports: `review/final-mobile.report.html` and
`review/final-desktop.report.html` beneath the local artifact directory.
These are local lab observations, not field Core Web Vitals or guarantees.

Earlier diagnostic runs are retained, including an interrupted pass, a failing
history-race run and GPU-disabled software-rendering stress audits. They are
not acceptance. Runtime PMREM filtering was removed after the stress audit;
the same room/mip chain is baked once. Asynchronous shader compilation and
touch/data-saver activation preserve the visual without delaying content.
No browser, user-agent or Lighthouse detection changes the experience.

## Visual Critique

Compared the actual rendered concepts and final pages against the original
brief and a fully loaded basement.studio reference. The useful agency bar is
authored material, clear identity, varied pacing and confident evidence, not
copying its room, assets or interaction. Aperture has one physical opening and
then gives the work room to read; it does not keep repeating the same object.

Refinement addressed the oversized mobile concept, off-axis rotation framing,
development asset double-prefix, wrapped labels, mobile biography line breaks,
static poster contamination, no-JavaScript header contrast and a profile-label
contrast failure. The full suite also exposed a delayed native-close event
interfering with rapid Back/Forward; state now owns close, with native cancel
handled explicitly, and five repeated cycles pass at both tested widths.

Remaining trade-offs: the sculpture is symbolic rather than a running AI model;
the retained portrait is an illustration; source-only studies do not acquire
invented product media. The real n8n export has limited native resolution, so
source inspection and the existing recording remain the detail paths. These
limits are preferable to disguising fabricated evidence as finished products.

## Performance And Accessibility Boundaries

The 3D chunk remains about 566kB minified / 141kB gzip and the baked HDR lighting
about 1.09MB compressed. Both are lazy; touch/data-saving visitors request them
only on activation. The meaningful opening is already a clean raster and HTML.
The scene caps pixel ratio and 30fps, pauses offscreen/hidden/in cases, releases
GPU resources and respects reduced motion. Vite's large-chunk warning is kept
visible, not hidden by increasing its threshold. Low-end software rendering can
still be expensive after activation; pause and the static alternative remain.

Automated accessibility is not WCAG certification. Keyboard/focus/menu behavior
was exercised, but no screen reader, Safari, Firefox or physical phone was
available for this final pass. Standalone Playwright and Chrome DevTools were
used; the Codex in-app native browser bridge was unavailable in this session.
External URL destinations are checked; third-party uptime and video playback
are not asserted. No original AI/cloud application or email workflow was run.

## Preservation And Publication

Typed project data, case-note facts, CV bytes, professional profile, email,
social/Upwork, repository, Medium and video destinations are preserved. Existing
CV discrepancies remain an owner decision; no PDF content was silently edited.
The public URL stays https://gautax.github.io/yahya-portfolio/ and Vite's base
stays `/yahya-portfolio/`. No backend, paid service, key or runtime CDN was added.

Git protection: baseline commit `5c492c6`, tag `baseline/systems-atlas-react`;
redesign branch `design/lab-studio`. `main` retains the baseline. No remote was
configured, no push/workflow dispatched and no Pages settings changed. Public
deployment remains explicitly on hold. Only `dist/` is deployable, using the
existing manual, false-by-default approval workflow after owner approval.

Run instructions: [README](../README.md). Publication hazards and procedure:
[Migration And Deployment](MIGRATION-DEPLOYMENT.md). Old delivery/QA reports are
marked historical and must not be used as the current design's evidence.
