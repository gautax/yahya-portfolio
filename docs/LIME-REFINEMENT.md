# Lime And Spatial Continuity

## Brief

The owner likes the current layout and inline physics. Preserve them. Replace
the uncomfortable red, particularly the contact ending; lime is the preferred
direction. Research free plugins, components and techniques that can make the
experience more memorable for a recruiter or client.

## Color Decisions

- Moss `#526a2d` replaces small red accents in light mode; dark mode uses
  `#cde79d` with a separate dark on-accent ink. Focus rings remain visible.
- The contact band is soft `#deedb4` with `#20291b` text, not a neon green fill.
  A darker local accent preserves control/focus contrast in both themes.
- Outreach artwork uses forest `#285243`. The actual n8n capture is unchanged.
- Existing sky, pale green, ink, pink and yellow project identities remain,
  avoiding a uniformly green site. Source assets, CVs and all facts stay intact.

## Research And Selection

The plugin directory was searched for frontend design, animation and browser
testing capabilities. Product Design, Figma, Adobe Express and Floot appeared.
None was necessary: the existing local React/Motion/browser setup provides the
needed control without another account, service or hosting dependency. No new
plugin, skill package or npm dependency was installed.

Compared live demonstrations, available source and primary documentation:

| Candidate | Finding | Decision |
| --- | --- | --- |
| [Motion shared layout](https://motion.dev/examples/react-shared-layout-animation) | Live example inspected and interacted with; implementation inspected. Spatial continuity makes related views feel connected. | Use the principle for project exploration, rather than unrelated tab decoration. |
| [Native View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions/same-document) | Browser snapshots connect an originating element with a new view; feature detection allows immediate fallback. | Selected for visible print-to-study transitions, with native dialogs retained. |
| [React Bits Pixel Transition](https://reactbits.dev/animations/pixel-transition) | Official description and TypeScript implementation inspected. The live preview did not finish rendering during browser inspection. Canvas pixel dissolve supports several reveal patterns. | Not selected: the retro dissolve would compete with the physical print language. |
| [React Bits Spotlight Card](https://reactbits.dev/components/spotlight-card) | Pointer light is decorative; the site already has responsive dots and tactile cards. | No additional glow or repeated card chrome. |
| [Magic UI Animated Beam](https://magicui.design/docs/components/animated-beam) | Useful for actual system relationships. | Already adapted in the case-study architectures; retain rather than duplicate. |

MDN's [startViewTransition reference](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
informed progressive enhancement. The installed UI/UX skill's reduced-motion
and excessive-motion guidance supports one intentional interaction, not effects
on every section. Source/demo screenshots remain local QA artifacts.

## Implemented Interaction

A selected visible project print unfolds into its genuine case study in 480ms.
Closing returns spatially toward the originating print in 320ms. A shorter,
matched crossfade and an opaque paper ground prevent underlying text from
ghosting through. This runs only on deliberate navigation, not hover or scroll.

Native dialog semantics, focus restoration, modified-click links, browser
history, deep links and locked technology descriptions are preserved. Rapid
Escape and navigation cancel stale snapshot callbacks; cleanup removes temporary
names. Offscreen/missing origins, reduced motion and unsupported browsers update
immediately. After Next changes the project, close does not fold into a wrong
project's print.

Implementation is in `src/hooks/useProjectTransition.ts`, integrated by App.
No backend, paid service, analytics, key or runtime CDN is introduced.

## Verification And Review

- Strict TypeScript and all 20 unit/deployment/preservation/render tests pass.
- `tests/lime-qa.cjs` passes all 12 result groups: native opening/closing,
  keyboard/focus restoration, repeated Escape, Back/Forward during capture,
  instant fallbacks and six automated accessibility scans in both themes.
- `tests/field-qa.cjs` remains the comprehensive production regression suite.
- Motion captures include normal/reduced entrance and exit, nine frames per
  capture. Fixed 1000x760 evidence is not physical-device frame-rate proof.
- Independent captured-motion review: ship at that scope. A shadow handoff
  defect was found and fixed before the final captures. The exit report's DOM
  shadow warning remains in the raw data; the reviewer verified the painted
  snapshot shadow is continuous. No remaining observed material visual fixes.

Current capture/review folder: `qa/artifacts/lime-refinement/`.
Frozen browser run: `qa/artifacts/electric-index/2026-12-12T00-59-31-987Z-qa/`:
104 passed, 0 failed, 72 screenshots at six widths. No executable source,
configuration, asset or frozen-suite changes after this run.
All original professional content, links and 12 original asset hashes, including
both CVs, are checked against the unchanged preservation fixture.

Final isolated Lighthouse runs on the completed static build:

| Mode | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | 100 | 100 | 100 | 100 | 0.9s | 90ms | 0.002 |
| Desktop | 100 | 100 | 100 | 100 | 0.3s | 0ms | 0.001 |

Reports are in the review folder. These are local lab measurements, not field
Core Web Vitals, a physical-device guarantee or an accessibility certification.
The changed-file design detector reported no findings.

## Recovery And Hosting

The visually approved inline version is protected at `d4a8a3c` with tag
`baseline/inline-projects`. Refinement branch: `refine/lime-transitions`.
GitHub Pages base `/yahya-portfolio/`, public URL and manual approval workflow
are unchanged. No public deployment, push or repository setting change.

Preview: http://127.0.0.1:4173/yahya-portfolio/
Local review: http://127.0.0.1:8765/qa/artifacts/lime-refinement/
