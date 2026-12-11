# React Production QA

> Historical Systems Atlas results, not current Aperture Lab acceptance.
> Current checks and evidence are in [Studio Delivery](STUDIO-DELIVERY.md).

Latest run: 2026-12-11T09-11-26-505Z-react-visual-final. Target: http://127.0.0.1:4173/yahya-portfolio/

## Results

- 173 checks passed; 0 failed; 82 settled screenshots.
- Chrome: 159.0.8154.58; Node v24.22.3. Fresh isolated contexts; viewport widths 360, 390, 768, 1024, 1440, 1920px.
- Desktop project controls apply at >=851px; mobile project picker below. The source uses a separate <=600px menu breakpoint.
- All interaction assertions run before screenshot animation suppression. Captures wait for fonts, finite animations and stable geometry; the hero is paused through its real control for standard screenshots. Playwright disables remaining animation only during capture.
- Capture-only exclusion: section/project/preview screenshots temporarily hide .site-header with Playwright screenshot style (visibility:hidden, layout preserved) to avoid a fixed-header stitching artifact. The style is automatically removed after capture. Full-page shots and all keyboard, responsive, overflow and overlap checks keep the actual header.
- Screenshots are evidence, not an automated aesthetic or complete accessibility certification. These are responsive desktop-browser viewports, not physical-device emulation.
- External links are checked for exact destinations, not remote availability/playback. CV tests check GET status, MIME, signature and link paths only; no CV content is asserted.
- Hashed built entry discovered from the original production HTML under the configured bundles/ directory: http://127.0.0.1:4173/yahya-portfolio/bundles/index-DoY6CCSM.js. Blocked-module scenarios abort only this exact URL, including origin and query. Only its script request and exact resource console message for net::ERR_BLOCKED_BY_CLIENT or net::ERR_BLOCKED_BY_CLIENT.Inspector are expected.
- With javaScriptEnabled:false only, Chromium may report csp for script preloads. Only exact same-origin entry/modulepreload URLs discovered from production HTML and that exact reason are expected. Native disclosures use focus/Enter. No-JavaScript capture scrolling uses direct instant DOM scroll and page clips because the utility-world stability RAF can be disabled; this does not bypass behavior assertions.
- Console warnings, hydration mismatch/recovery diagnostics, uncaught exceptions, unexpected failed requests and HTTP >=400 responses fail in every context. There is no React-specific diagnostic suppression.
- Source/assets changed during this run: none of the 42 tracked application source/assets files.

## Failures

No failures observed in the latest run.

## Coverage

- All 165 original baseline checks retained, plus production HTML/bundle discovery, pre-rendered typed content, canonical/public URL preservation, HTTP/hash checks for original assets and built HTML references, initial hydration, copied project URLs, and keyboard cross-link destination focus (173 scheduled checks).
- Six widths: fresh boot/title, actual Tab-to-skip behavior, responsive controls, closed/open-resume horizontal overflow, real-header hit targets/hero-heading overlap, all three hero studies, all nine stage clicks, hover-resistant stage locking, project links, animation pause, actual viewport/full-page and five major sections.
- At 360px, all three hero index labels must remain single-line at the original 10px font size and fit their tracks; the three glyph top positions must align within 1px after fonts and hover transitions settle. These assertions are part of the existing layout check, preserving the 173-check total.
- Every project at every width: exact repository/secondary URLs, displayed key decision and native engineering-notes disclosure, every technology button, unique aria-pressed selection, click-resistant-to-hover detail, source-derived active flow indices, remembered selection and all filters.
- Keyboard: desktop ArrowLeft/ArrowRight/Home/End tabs and Tab into content; compact native select; forecast End to t+24; modal exclusion of background page content and Escape/opener restoration; mobile menu default center click, explicit SVG click, Enter open, first-link focus, Tab/Escape/focus restoration and link dismissal. Native Chrome may focus browser chrome at the end of a modal tab cycle; body as activeElement with document.hasFocus() false is recorded, not misclassified as a page escape.
- Theme persistence through reload and a second page; dark full-page/project screenshots at 390/1440px; fresh-context light defaults.
- Deep weather query, selected-project reload, popstate back/forward, unknown query fallback, real modified-click project targets, copied URLs for every case, print fallbacks, reduced motion, no JavaScript and blocked production entry at 390/1440px.
- At both 390px and 1440px, Enter on hero/capabilities/about project cross-links must focus the committed project heading with tabindex=-1; the next Tab must reach that project's primary repository link. Every cross-link is repeated while its project is already selected. These assertions use actual keyboard input, not synthetic click dispatch.
- Unexpected console warnings/errors, hydration/page/request/HTTP errors checked separately for every context. PDF GET validates both original paths using resolved URLs, independent of native href spelling. React/config/build source and original assets are hashed before/after, including additions/removals; legacy script.js and js/ files are not tracked. No app, asset, deployment or remote account changes.

## Run History

| Run | Passed | Failed | Screenshots |
| --- | ---: | ---: | ---: |
| [2026-12-10T23-43-22-477Z-initial](../qa/artifacts/2026-12-10T23-43-22-477Z-initial/interrupted.json) | not finalized | not finalized | 73 |
| [2026-12-10T23-53-23-599Z-rerun](../qa/artifacts/2026-12-10T23-53-23-599Z-rerun/results.json) | 151 | 7 | 83 |
| [2026-12-11T07-03-09-549Z-final-frozen](../qa/artifacts/2026-12-11T07-03-09-549Z-final-frozen/results.json) | 165 | 0 | 82 |
| [2026-12-11T08-45-02-496Z-react-production](../qa/artifacts/2026-12-11T08-45-02-496Z-react-production/results.json) | 2 | 2 | 1 |
| [2026-12-11T08-46-01-999Z-react-production-bundles](../qa/artifacts/2026-12-11T08-46-01-999Z-react-production-bundles/results.json) | 167 | 4 | 86 |
| [2026-12-11T08-51-48-285Z-react-production-final](../qa/artifacts/2026-12-11T08-51-48-285Z-react-production-final/results.json) | 170 | 1 | 82 |
| [2026-12-11T09-02-18-952Z-react-frozen-focus-final](../qa/artifacts/2026-12-11T09-02-18-952Z-react-frozen-focus-final/results.json) | 173 | 0 | 82 |
| [2026-12-11T09-11-26-505Z-react-visual-final](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/results.json) | 173 | 0 | 82 |

Rows from harness revisions 1-3 describe the former static application, not React production acceptance. The static baseline was 165/165 checks and 82 screenshots.

React harness revisions 4-5 exposed runner assumptions, not established app defects: revision 4 expected the Vite default assets/ directory instead of the configured bundles/, and revision 5 did not recognize Chrome's exact net::ERR_BLOCKED_BY_CLIENT.Inspector reason for an intentionally aborted script. Revision 6 validates the configured hashed bundle path and accepts only the two exact block reasons for the exact discovered entry URL. The superseded evidence is retained above.

The initial run used revision 1 of the QA harness and was interrupted in the no-JavaScript scenario: its requestAnimationFrame settle callback could not run with page JavaScript disabled. Earlier failures also misclassified native browser-chrome focus as a modal escape, causing blocked-dialog follow-on failures; project-copy comparisons encountered source changes mid-run. These were harness/source-race observations, not established app defects. The final run uses bounded Node-side settling, distinguishes browser chrome from background content, closes dialogs after failed checks and excludes the fixed header only during section capture. It supersedes the incomplete initial run.

## Screenshots

| Capture | Width | Evidence |
| --- | ---: | --- |
| width-360-viewport | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-viewport.png) |
| width-360-full | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-full.png) |
| width-360-home | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-home.png) |
| width-360-projects | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-projects.png) |
| width-360-expertise | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-expertise.png) |
| width-360-about | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-about.png) |
| width-360-contact | 360 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-360-contact.png) |
| resume-open-390 | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/resume-open-390.png) |
| width-390-viewport | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-viewport.png) |
| width-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-full.png) |
| width-390-home | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-home.png) |
| width-390-projects | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-projects.png) |
| width-390-expertise | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-expertise.png) |
| width-390-about | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-about.png) |
| width-390-contact | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-390-contact.png) |
| project-390-outreach | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-outreach.png) |
| project-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-weather.png) |
| project-390-symptom | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-symptom.png) |
| project-390-agents | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-agents.png) |
| project-390-prescription | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-prescription.png) |
| project-390-rag | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-390-rag.png) |
| dialog-390-outreach | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dialog-390-outreach.png) |
| forecast-390-t24 | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/forecast-390-t24.png) |
| dialog-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dialog-390-weather.png) |
| dark-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dark-390-full.png) |
| dark-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dark-390-weather.png) |
| width-768-viewport | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-viewport.png) |
| width-768-full | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-full.png) |
| width-768-home | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-home.png) |
| width-768-projects | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-projects.png) |
| width-768-expertise | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-expertise.png) |
| width-768-about | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-about.png) |
| width-768-contact | 768 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-768-contact.png) |
| width-1024-viewport | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-viewport.png) |
| width-1024-full | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-full.png) |
| width-1024-home | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-home.png) |
| width-1024-projects | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-projects.png) |
| width-1024-expertise | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-expertise.png) |
| width-1024-about | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-about.png) |
| width-1024-contact | 1024 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1024-contact.png) |
| resume-open-1440 | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/resume-open-1440.png) |
| width-1440-viewport | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-viewport.png) |
| width-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-full.png) |
| width-1440-home | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-home.png) |
| width-1440-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-projects.png) |
| width-1440-expertise | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-expertise.png) |
| width-1440-about | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-about.png) |
| width-1440-contact | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1440-contact.png) |
| project-1440-outreach | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-outreach.png) |
| project-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-weather.png) |
| project-1440-symptom | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-symptom.png) |
| project-1440-agents | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-agents.png) |
| project-1440-prescription | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-prescription.png) |
| project-1440-rag | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/project-1440-rag.png) |
| dialog-1440-outreach | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dialog-1440-outreach.png) |
| forecast-1440-t24 | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/forecast-1440-t24.png) |
| dialog-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dialog-1440-weather.png) |
| dark-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dark-1440-full.png) |
| dark-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/dark-1440-weather.png) |
| width-1920-viewport | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-viewport.png) |
| width-1920-full | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-full.png) |
| width-1920-home | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-home.png) |
| width-1920-projects | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-projects.png) |
| width-1920-expertise | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-expertise.png) |
| width-1920-about | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-about.png) |
| width-1920-contact | 1920 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/width-1920-contact.png) |
| deep-link-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/deep-link-390-weather.png) |
| print-390-full | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/print-390-full.png) |
| reduced-390-hero | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/reduced-390-hero.png) |
| reduced-390-weather | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/reduced-390-weather.png) |
| fallback-390-no-js-full | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-390-no-js-full.png) |
| fallback-390-no-js-projects | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-390-no-js-projects.png) |
| fallback-390-blocked-module-full | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-390-blocked-module-full.png) |
| fallback-390-blocked-module-projects | 390 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-390-blocked-module-projects.png) |
| deep-link-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/deep-link-1440-weather.png) |
| print-1440-full | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/print-1440-full.png) |
| reduced-1440-hero | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/reduced-1440-hero.png) |
| reduced-1440-weather | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/reduced-1440-weather.png) |
| fallback-1440-no-js-full | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-1440-no-js-full.png) |
| fallback-1440-no-js-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-1440-no-js-projects.png) |
| fallback-1440-blocked-module-full | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-1440-blocked-module-full.png) |
| fallback-1440-blocked-module-projects | 1440 | [PNG](../qa/artifacts/2026-12-11T09-11-26-505Z-react-visual-final/fallback-1440-blocked-module-projects.png) |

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
npm ci --ignore-scripts
npm run build
npm run preview -- --port 4173 --strictPort
# In another terminal, only after the build owner confirms production readiness:
node tests/portfolio-qa.cjs --label=react-production
```

Use Node 24.22.3 (native file-URL TypeScript imports), the locked local playwright-core dependency, and an existing Chrome installation. No browser download is used. Optional PORTFOLIO_QA_URL and PORTFOLIO_QA_CHROME override the production-preview URL and Chrome binary. Linux defaults to /usr/bin/google-chrome. Keep /yahya-portfolio/ in the target path.

Only tests/portfolio-qa.cjs, docs/QA-REACT.md and qa/artifacts outputs belong to this QA task. docs/QA-AUTOMATED.md remains the historical static QA report. App-source hashes, production asset HTTP/hash results and raw diagnostics are in each results.json.
