# Electric Index / Delivery

Historical baseline at `0fba9c9` / `baseline/electric-index`. The owner liked
this version and subsequently requested inline cards, no X-ray and a quiet
React Bits background. Current evidence: [Inline Refinement](INLINE-REFINEMENT.md).

## Direction

The owner rejected Aperture Lab and delegated creative control. Electric Index
replaces its dark metallic/serif world with expressive typography, vivid project
prints, a work-first contact sheet and a deliberately playful physical reading.
This is not the previous layout with a new accent color or another 3D object.

Preview: http://127.0.0.1:4173/yahya-portfolio/

Review gallery: `qa/artifacts/electric-index/review/index.html`, also available at
http://127.0.0.1:8765/qa/artifacts/electric-index/review/index.html while the local
artifact server is running. It includes before/after, mobile, full pages,
workbench, X-ray, case studies and audit evidence. Artifacts remain local and
are not included in `dist/`.

## Design Decisions

- Bricolage Grotesque and Manrope replace the serif/metal identity. A compact
  asterisk/name signature, cherry red, ink and white establish the person.
- The opening shows actual work, not a generic sculpture. A horizontal contact
  sheet supports native scrolling, touch, mouse dragging, keyboard and arrows.
- Six individually composed project prints distinguish automation, forecasting,
  retrieval, agent orchestration, OCR and document routing. The n8n capture is
  real; all 24 plotted temperatures are the repository sample. Other graphics
  are explicitly source-derived architecture, not fake application screenshots.
- X-ray exposes each project's actual stages and stack. Curved Magic UI-derived
  beams connect measured nodes; selection is deliberate and survives hover.
- Play opens "Work, in motion.": the actual project prints become bounded
  physical objects. Matter.js handles collisions, sleeping and drag constraints.
  Pointer/keyboard movement, pause/resume, reset and real case links all work.
- The page alternates a bright gallery, ink capability chapter, personal research
  chronology and cherry contact close. Project proportions/vertical alignment
  vary; sections are not nested floating cards or repeated dashboard panels.

The optional workbench is loaded only when requested, stops when hidden/paused
or asleep, and is disposed on close. Reduced motion starts it paused; choosing
Resume explicitly opts into movement. Native disclosures and links preserve
the useful portfolio without JavaScript. No cursor replacement, sound, scroll
hijacking, autoplay video or runtime remote service is introduced.

## Verification And Evidence

Current suite: `tests/field-qa.cjs`. The earlier `studio-qa.cjs` and prior reports
are historical, not the current acceptance suite. The frozen run stores both
source hash manifests and its browser diagnostics with the screenshots.

Final run: `2026-12-11T20-35-46-662Z-qa`, **101 passed / 0 failed**, with 70
screenshots and unchanged source/configuration/assets/tests. Earlier passes
remain as diagnostics; this is the acceptance run for the final implementation.

Six widths: 360, 390, 768, 1024, 1440 and 1920px. Coverage includes every project
and technology explanation, filters, X-ray, reel drag/keyboard navigation,
physical drag/pause/reset/keyboard/case links, menu focus, nested previews,
forecast selection, deep links, repeated history traversal, themes, original
downloads/destinations, reduced-motion opt-in, touch and static alternatives.

Strict TypeScript, 20 unit/deployment/preservation/render tests, production
build/verifier and development HTTP smoke pass. Full npm audit reports zero
vulnerabilities. All 12 original assets, including both CVs, retain exact bytes.

Fresh final-build Lighthouse 13.8.0, Chrome 159, isolated normal GPU-enabled
contexts with standard simulated throttling:

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 99 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

Mobile FCP/LCP 0.9s, TBT 120ms, CLS 0.021. Reports are in
`qa/artifacts/electric-index/review/final-*.report.html`. These are local lab
observations, not field Core Web Vitals or device-independent guarantees.

Additional axe-core scans of the open workbench and case dialog at 390/1440px
found no automated violations. Results: `review/interactive-accessibility.json`.
This does not constitute screen-reader testing or accessibility certification.

During refinement, screenshot review moved the case action out of the artwork
so it could not obscure workflow labels. The audit also corrected small-text
contrast and redundant accessible link naming. The workbench now clears stored
velocity on pause and permits explicit motion opt-in from a paused reduced-motion
default. These are covered by the current browser suite, not ignored findings.

## Implementation

Current presentation: `src/field/` and `styles.css`. Shared case-study behavior,
typed facts, state transitions, profile, contact and previews are reused.
Bricolage is self-hosted under OFL. Matter.js is a pinned, free MIT dependency;
its published instructions/scripts and license were inspected before installing
with lifecycle scripts disabled. Notices ship in `assets/licenses/`.

The normal page does not import the old Three.js hero or its lighting. The
physics interaction is a separate roughly 90kB / 28kB gzip lazy chunk. Original
Three.js assets/source remain preserved for recovery, not loaded by visitors.
All hosting remains static, with no paid tool, backend, credential or API call.

## Limits And Publication

Automated checks use Chromium and responsive viewports, including a touch
context. They are not Safari/Firefox, physical-phone or screen-reader coverage.
External destinations are verified as exact URLs, not guaranteed third-party
uptime or video playback. AI/cloud projects themselves were not executed.
The portrait remains the original illustration; source-only projects do not
gain invented media or outcomes. Existing CV discrepancies remain untouched.

The Codex in-app bridge was unavailable; standalone Playwright and the existing
Chrome DevTools integration provided browser control. No formal native skill
engine gate is claimed. Frontend/Taste/Impeccable guidance informed composition,
motion, truth boundaries and the visual/browser refinement.

Recovery: `1c3c217`, tag `baseline/aperture-lab`; the initial Systems Atlas is
also retained at `5c492c6`, tag `baseline/systems-atlas-react`. Current branch:
`design/electric-index`. No remote is configured, nothing was pushed and no
workflow or Pages setting was changed. Public deployment requires explicit
owner approval. The original URL, `/yahya-portfolio/` base and manual approval
workflow are preserved. See [README](../README.md) and [Deployment](MIGRATION-DEPLOYMENT.md).
