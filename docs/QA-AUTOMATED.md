# Automated Portfolio QA

> Historical vanilla QA. Current React production coverage and results are in
> [React QA](QA-REACT.md). The old server address and scores below do not apply
> to the migrated implementation.

Latest run: 2026-12-11T07-03-09-549Z-final-frozen. Target: http://127.0.0.1:8765/?preview=atlas

## Results

- 165 checks passed; 0 failed; 82 settled screenshots.
- Chrome: 159.0.8154.58; Node v24.22.3. Fresh isolated contexts; viewport widths 360, 390, 768, 1024, 1440, 1920px.
- Desktop project controls apply at >=851px; mobile project picker below. The source uses a separate <=600px menu breakpoint.
- All interaction assertions run before screenshot animation suppression. Captures wait for fonts, finite animations and stable geometry; the hero is paused through its real control for standard screenshots. Playwright disables remaining animation only during capture.
- Capture-only exclusion: section/project/preview screenshots temporarily hide .site-header with Playwright screenshot style (visibility:hidden, layout preserved) to avoid a fixed-header stitching artifact. The style is automatically removed after capture. Full-page shots and all keyboard, responsive, overflow and overlap checks keep the actual header.
- Screenshots are evidence, not an automated aesthetic or complete accessibility certification. These are responsive desktop-browser viewports, not physical-device emulation.
- External links are checked for exact destinations, not remote availability/playback. CV tests check GET status, MIME, signature and link paths only; no CV content is asserted.
- Blocked-module scenarios deliberately abort js/projects.js. Only the matching request and ERR_BLOCKED_BY_CLIENT console messages are expected; all other errors still fail.
- With javaScriptEnabled:false only, Chromium may report csp for script preloads of /js/projects.js, /js/case-notes.js and /js/visuals.js. Only these exact same-origin script URLs and that exact reason are expected. Native disclosures use focus/Enter. No-JavaScript capture scrolling uses direct instant DOM scroll and page clips because the utility-world stability RAF can be disabled; this does not bypass behavior assertions.
- Source/assets changed during this run: none of the 18 tracked application source/assets files.

## Failures

No failures observed in the latest run.

## Resolved Regressions

- **Mobile menu:** the intermediate run reproduced an SVG click target detached by icon replacement, causing the document outside-click handler to close the menu immediately. The app owner switched that handler to `event.composedPath()`. The final run passes default center click, explicit SVG click, keyboard Enter, first-link focus, Escape restoration and navigation dismissal at 360px and 390px. The earlier [event trace](../qa/artifacts/2026-12-10T23-53-23-599Z-rerun/mobile-menu-click-repro.json) is retained as historical evidence.
- **Resume popup:** the intermediate run found document width 418px at a 390px viewport; a targeted reproduction also found 406px at 360px. The app owner right-aligned the popup. Final open-disclosure overflow checks pass at all six widths, with no-JavaScript and blocked-module fallbacks passing at 390px and 1440px.
- **Harness corrections:** the four intermediate no-JavaScript failures came from utility-RAF capture settling and expected disabled-module preload classification, not four independent site bugs. Revision 3 uses direct instant scrolling/page clips and native focus/Enter, and expects only the three named same-origin script preloads with the exact `csp` failure reason in the disabled-JavaScript context.
- **Frozen evidence:** all 18 application source/assets hashes match before/after the successful run. Raw checks, versions, diagnostics and hashes are in [the final result manifest](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/results.json). The 151/7 historical row below is superseded, not the delivery result. The QA Chrome process has closed.

## Coverage

- Six widths: fresh boot/title, actual Tab-to-skip behavior, responsive controls, closed/open-resume horizontal overflow, real-header hit targets/hero-heading overlap, all three hero studies, all nine stage clicks, hover-resistant stage locking, project links, animation pause, actual viewport/full-page and five major sections.
- Every project at every width: exact repository/secondary URLs, displayed key decision and native engineering-notes disclosure, every technology button, unique aria-pressed selection, click-resistant-to-hover detail, source-derived active flow indices, remembered selection and all filters.
- Keyboard: desktop ArrowLeft/ArrowRight/Home/End tabs and Tab into content; compact native select; forecast End to t+24; modal exclusion of background page content and Escape/opener restoration; mobile menu default center click, explicit SVG click, Enter open, first-link focus, Tab/Escape/focus restoration and link dismissal. Native Chrome may focus browser chrome at the end of a modal tab cycle; body as activeElement with document.hasFocus() false is recorded, not misclassified as a page escape.
- Theme persistence through reload and a second page; dark full-page/project screenshots at 390/1440px; fresh-context light defaults.
- Deep weather query, selected-project reload, popstate back/forward, unknown query fallback, real modified-click project targets, print fallbacks, reduced motion, no JavaScript and blocked transitive module at 390/1440px.
- Unexpected console/page/request/HTTP errors checked separately for every context. PDF GET validates both original paths. No app, asset, deployment or remote account changes.

## Run History

| Run | Passed | Failed | Screenshots |
| --- | ---: | ---: | ---: |
| [2026-12-10T23-43-22-477Z-initial](../qa/artifacts/2026-12-10T23-43-22-477Z-initial/interrupted.json) | not finalized | not finalized | 73 |
| [2026-12-10T23-53-23-599Z-rerun](../qa/artifacts/2026-12-10T23-53-23-599Z-rerun/results.json) | 151 | 7 | 83 |
| [2026-12-11T07-03-09-549Z-final-frozen](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/results.json) | 165 | 0 | 82 |

The initial run used revision 1 of the QA harness and was interrupted in the no-JavaScript scenario: its requestAnimationFrame settle callback could not run with page JavaScript disabled. Earlier failures also misclassified native browser-chrome focus as a modal escape, causing blocked-dialog follow-on failures; project-copy comparisons encountered source changes mid-run. These were harness/source-race observations, not established app defects. The final run uses bounded Node-side settling, distinguishes browser chrome from background content, closes dialogs after failed checks and excludes the fixed header only during section capture. It supersedes the incomplete initial run.

## Screenshots

| Capture | Width | Evidence |
| --- | ---: | --- |
| width-360-viewport | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-viewport.png) |
| width-360-full | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-full.png) |
| width-360-home | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-home.png) |
| width-360-projects | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-projects.png) |
| width-360-expertise | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-expertise.png) |
| width-360-about | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-about.png) |
| width-360-contact | 360 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-360-contact.png) |
| resume-open-390 | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/resume-open-390.png) |
| width-390-viewport | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-viewport.png) |
| width-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-full.png) |
| width-390-home | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-home.png) |
| width-390-projects | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-projects.png) |
| width-390-expertise | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-expertise.png) |
| width-390-about | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-about.png) |
| width-390-contact | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-390-contact.png) |
| project-390-outreach | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-outreach.png) |
| project-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-weather.png) |
| project-390-symptom | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-symptom.png) |
| project-390-agents | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-agents.png) |
| project-390-prescription | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-prescription.png) |
| project-390-rag | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-390-rag.png) |
| dialog-390-outreach | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dialog-390-outreach.png) |
| forecast-390-t24 | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/forecast-390-t24.png) |
| dialog-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dialog-390-weather.png) |
| dark-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dark-390-full.png) |
| dark-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dark-390-weather.png) |
| width-768-viewport | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-viewport.png) |
| width-768-full | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-full.png) |
| width-768-home | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-home.png) |
| width-768-projects | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-projects.png) |
| width-768-expertise | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-expertise.png) |
| width-768-about | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-about.png) |
| width-768-contact | 768 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-768-contact.png) |
| width-1024-viewport | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-viewport.png) |
| width-1024-full | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-full.png) |
| width-1024-home | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-home.png) |
| width-1024-projects | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-projects.png) |
| width-1024-expertise | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-expertise.png) |
| width-1024-about | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-about.png) |
| width-1024-contact | 1024 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1024-contact.png) |
| resume-open-1440 | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/resume-open-1440.png) |
| width-1440-viewport | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-viewport.png) |
| width-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-full.png) |
| width-1440-home | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-home.png) |
| width-1440-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-projects.png) |
| width-1440-expertise | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-expertise.png) |
| width-1440-about | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-about.png) |
| width-1440-contact | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1440-contact.png) |
| project-1440-outreach | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-outreach.png) |
| project-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-weather.png) |
| project-1440-symptom | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-symptom.png) |
| project-1440-agents | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-agents.png) |
| project-1440-prescription | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-prescription.png) |
| project-1440-rag | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/project-1440-rag.png) |
| dialog-1440-outreach | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dialog-1440-outreach.png) |
| forecast-1440-t24 | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/forecast-1440-t24.png) |
| dialog-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dialog-1440-weather.png) |
| dark-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dark-1440-full.png) |
| dark-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/dark-1440-weather.png) |
| width-1920-viewport | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-viewport.png) |
| width-1920-full | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-full.png) |
| width-1920-home | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-home.png) |
| width-1920-projects | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-projects.png) |
| width-1920-expertise | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-expertise.png) |
| width-1920-about | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-about.png) |
| width-1920-contact | 1920 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/width-1920-contact.png) |
| deep-link-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/deep-link-390-weather.png) |
| print-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/print-390-full.png) |
| reduced-390-hero | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/reduced-390-hero.png) |
| reduced-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/reduced-390-weather.png) |
| fallback-390-no-js-full | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-390-no-js-full.png) |
| fallback-390-no-js-projects | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-390-no-js-projects.png) |
| fallback-390-blocked-module-full | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-390-blocked-module-full.png) |
| fallback-390-blocked-module-projects | 390 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-390-blocked-module-projects.png) |
| deep-link-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/deep-link-1440-weather.png) |
| print-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/print-1440-full.png) |
| reduced-1440-hero | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/reduced-1440-hero.png) |
| reduced-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/reduced-1440-weather.png) |
| fallback-1440-no-js-full | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-1440-no-js-full.png) |
| fallback-1440-no-js-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-1440-no-js-projects.png) |
| fallback-1440-blocked-module-full | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-1440-blocked-module-full.png) |
| fallback-1440-blocked-module-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/fallback-1440-blocked-module-projects.png) |

## Observations

- 390px no JavaScript: 0 enabled hero-stage buttons in the static fallback. Static project summaries/navigation were tested separately; no JavaScript behavior is implied.
- 390px blocked module: 0 enabled hero-stage buttons in the static fallback. Static project summaries/navigation were tested separately; no JavaScript behavior is implied.
- 1440px no JavaScript: 0 enabled hero-stage buttons in the static fallback. Static project summaries/navigation were tested separately; no JavaScript behavior is implied.
- 1440px blocked module: 0 enabled hero-stage buttons in the static fallback. Static project summaries/navigation were tested separately; no JavaScript behavior is implied.
- 360px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.
- 390px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.
- 768px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.
- 1024px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.
- 1440px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.
- 1920px modal keyboard: 1 native browser-chrome focus transitions; no background-content focus allowed.

## Reproduce

```powershell
node tests/portfolio-qa.cjs --label=initial
# If the initial run fails while the shared redesign is changing, rerun once later:
node tests/portfolio-qa.cjs --label=rerun
```

Requires the existing localhost server, bundled Playwright path and installed Chrome configured at the top of the test. Optional PORTFOLIO_QA_URL and PORTFOLIO_QA_CHROME override those defaults.

Only tests/portfolio-qa.cjs, this generated report and qa/artifacts outputs belong to this QA task. App-source hashes and raw diagnostics are in each results.json.
