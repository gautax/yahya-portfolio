# Systems Atlas / Delivery

> Historical vanilla delivery. The current implementation is React/Vite/TypeScript.
> Use [React Migration](REACT-MIGRATION.md), [README](../README.md) and
> [Migration And Deployment](MIGRATION-DEPLOYMENT.md) for current commands and
> approval-gated publishing. Scores and screenshots below describe the former
> vanilla build, not the current React build.

## Direction

An editorial engineering portfolio rather than a dashboard or template card
grid. A large, direct identity introduces a purposeful input-to-output diagram;
visitors switch real project architectures and inspect one stage at a time.
Graphite/chartreuse establishes the opening, cobalt marks the work, and quiet
light surfaces keep technical content readable. Both light and dark modes work.

The independent visual review prompted a second composition pass: a shorter
handoff into Work, readable mobile stage labels, a recognizable portrait crop,
visible engineering decisions and a directly inspectable real workflow image.

## Architecture

Static HTML/CSS and ES modules, compatible with the existing GitHub Pages URL.
No framework migration, build step, backend, paid service or runtime API.
Project data, case-study notes and preview rendering are separated from page
behavior. Self-hosted licensed fonts and optimized image copies replace the
external font dependency and oversized portrait requests.

Essential identity, experience, contact information, both CVs and all project
summaries/source links exist in HTML. Native details/select/range/dialog controls
are enhanced with keyboard support and explicit state. A failed module leaves
a static, usable page. Motion respects reduced motion and document visibility.

## Main Improvements

- Rebuilt full-width opening and navigation, with recruiter access to work,
  experience, resumes and contact.
- Replaced the ambient network with a source-derived architecture study:
  automation, prediction and retrieval, with click-locked explanations.
- Six project exhibits with problem, approach, decision, technology roles,
  scope and direct sources; stable project query links support sharing.
- Project-specific previews: real workflow detail/full inspection, the actual
  published forecast, converging graph/vector/literature retrieval, and two
  distinct medical/admin agent crews.
- Compact technology-to-process mapping. Hover never overwrites a selection.
- Preserved weather repository and Medium links, outreach YouTube recording,
  both original CV paths and all social links; added the sourced medical-agents
  Vimeo recording. Upwork remains a distinct freelance route.
- Improved semantic labels, focus handling, responsive spacing, print output,
  no-JavaScript behavior, deep links, metadata, favicon and social preview data.
- Removed an initial forced layout; continuous packet motion uses transform
  rather than repainting an SVG stroke on every frame.

## Lighthouse

Official Lighthouse 13.8.0, bundled Node 24.22.3, installed Chrome 159.0.8154.58.
Navigation audits on the local static server, standard mobile emulation and
desktop preset. These are lab measurements, not production or field guarantees.

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

| Profile | FCP | LCP | Total Blocking Time | CLS |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 1.4s | 1.4s | 20ms | 0 |
| Desktop | 0.4s | 0.4s | 0ms | 0.001 |

Reports: [mobile](../qa/artifacts/review/lighthouse-mobile.html),
[desktop](../qa/artifacts/review/lighthouse-desktop.html). JSON files with the
same names preserve configuration and raw measurements. A separate current
DevTools desktop audit also reached 100 across its categories with no failures.

The first diagnostic used older Lighthouse 12.8.2 during concurrent work; its
performance scores are historical, not the final audit. A current compatible
runtime/version was reused instead of changing system Node settings.

These final reports were rerun after all application fixes, with the QA browser
closed. An earlier modern mobile run scored 99; the final frozen-source run
scored 100. Normal run-to-run variation is expected; no production guarantee
is inferred.

## Before And After

[Open the visual comparison](../qa/artifacts/review/index.html) or visit
http://127.0.0.1:8765/qa/artifacts/review/ while the local server is running.

- Desktop: [before](../qa/artifacts/review/before-desktop.png),
  [after](../qa/artifacts/review/after-desktop.png),
  [actual viewport](../qa/artifacts/review/after-desktop-viewport.png).
- Mobile: [before](../qa/artifacts/review/before-mobile.png),
  [after](../qa/artifacts/review/after-mobile.png),
  [actual viewport](../qa/artifacts/review/after-mobile-viewport.png).

Final visual inspection covered the six target widths, light and dark project
states, real workflow evidence, forecast chart, retrieval architecture, About
and Contact. Font/image loading and fixed-header capture artifacts were checked
separately from actual overlap. The complete section/state gallery is indexed
in the automated QA report.

## Browser QA

The frozen-source regression run passed **165 checks with zero failures** and
captured **82 settled screenshots**. All 18 tracked application source/assets
hashes matched before and after the run. There were no unexpected console,
page, network or HTTP errors. The test browser closed successfully.

The authoritative result and complete screenshot index are in
[QA-AUTOMATED.md](QA-AUTOMATED.md). Both PDF URLs returned HTTP 200 with the
correct MIME type and PDF signature; the original PDF files are unchanged.

Coverage includes 360, 390, 768, 1024, 1440 and 1920px; all projects, technology
choices and filters; native keyboard controls, modal focus/Escape, menu focus,
theme persistence, links, both PDF downloads, deep links, print, reduced motion,
script failure, and unexpected browser/network errors.

Section-only screenshots exclude the fixed header during capture to prevent
stitching artifacts. Viewport/full-page evidence keeps it visible. This capture
exclusion never changes the actual UI or keyboard/overlap assertions.

## Review Disposition

- Design: compressed the repeated Work preface, increased mobile label sizes,
  promoted real decisions, cropped the existing portrait for recognition and
  made the authentic workflow detail directly inspectable. Kept full source.
- Engineering: corrected mobile forward focus, native new-tab destinations,
  fallback dead controls/motion, popup focus contrast, visibility pause state
  and print specificity. A separate browser reproduction caught an SVG target
  detachment during menu clicks; outside-click handling now uses composedPath.
- Recruiting: fixed weather-evaluation wording and surfaced medical/notebook
  scope. Retained the requested AI & Big Data identity; actual experience and
  institution titles remain CV-aligned. No seniority or commercial outcomes
  were invented. Personal contributions within the team project remain unknown.
- Performance: current compatible Lighthouse runs exceed the requested target.
  No dependency, excessive effect or content removal was used to chase a score.

Historical review documents remain unchanged as evidence of the review process:
[design](DESIGN-REVIEW.md), [engineering](ENGINEERING-REVIEW.md),
[recruiter/content](RECRUITER-REVIEW.md), [baseline](AUDIT.md).

## Evidence Boundaries And Remaining Limitations

- CV PDFs are unchanged. They use different phone numbers and retain research
  feature/evaluation claims that need owner reconciliation with the later
  published application. This redesign does not silently edit those documents.
- The public weather app has 42 schema inputs. The original CV's 43-feature
  research description may describe another stage. The final app has no
  published reproducible held-out/per-horizon evaluation, so unsupported
  final-app accuracy figures are not promoted on the page.
- Project backends, model inference, email sends, medical accuracy and cloud
  availability were not executed or certified. Diagrams are source-derived;
  the forecast is a repository sample, not live weather.
- Restricted LinkedIn/Upwork responses cannot establish a broken link or
  ownership. Their owner-provided URLs are preserved. Video link destinations
  and metadata were checked; playback is not guaranteed by these tests.
- Chrome responsive viewports are not physical-device or full cross-browser
  certification. Automated accessibility scores do not replace assistive-
  technology testing. Native controls and static fallbacks limit the risk.
- Some broader skill labels originate from the previous portfolio/CVs rather
  than these six repositories; no new production-scale experience is inferred.

## Running And Publishing

See [README.md](../README.md). Run from the root with
`python -m http.server 8765 --bind 127.0.0.1`, then visit
http://127.0.0.1:8765/?preview=atlas. No npm command is needed to run the site.

Nothing was pushed or deployed. The supplied directory has no Git metadata,
so no branch or commit was created. After approval, copy the served page,
stylesheet, root script, `js/` and `assets/` into the existing Pages source;
retain original asset URLs. Do not publish generated QA evidence or backups.

## Changed Files

- Rebuilt: `index.html`, `styles.css`, `script.js`.
- Added modules: `js/projects.js`, `js/case-notes.js`, `js/visuals.js`.
- Added optimized assets: `portrait-160.webp`, `portrait-640.webp`,
  `outreach-workflow.webp`, `favicon.svg`, two WOFF2 files and their licenses.
- Added documentation: `DESIGN.md`, `PROGRESS.md`, `README.md`, the source/review
  documents in `docs/`, and this delivery report.
- Added QA: `tests/portfolio-qa.cjs`, ignored screenshots/reports and `.gitignore`.
- Retained byte-for-byte: both original PNGs and both original CV PDFs, verified
  against the saved SHA-256 baseline.

## Recoverable Baseline

Original source archive:
`C:/Users/pc/.codex/tools/frontend-engineering/portfolio-baseline/original-source.zip`.
The original desktop/mobile screenshots and file hashes are alongside it in the
personal frontend-engineering tools directory. No user history was rewritten.
