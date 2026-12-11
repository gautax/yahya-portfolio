# Independent Design Review: Systems Atlas

## Scope And Evidence

Reviewed the current `http://127.0.0.1:8765/?preview=atlas` in an isolated,
headless installed Chrome instance through standalone Playwright. No shared
DevTools session was used. Inspected `index.html`, `styles.css`, `script.js`,
`js/visuals.js`, and the project notes. Compared the supplied `atlas-first.png`
and updated `atlas-full.png` with live desktop 1440x1000, desktop 1440x900, and
touch/mobile 390x844 views. Measurements below describe this concurrent-edit
snapshot, not an immutable final build.

Both hero and About portraits exist and render. The blank About image in the
supplied full-page capture is a lazy-loading capture artifact, not a missing
asset. Live image checks scrolled into view and awaited decoding. Entrance
animations were allowed to settle before judging text contrast.

Severity: P1 = address before considering the redesign finished; P2 = material
quality improvement; P3 = smaller interaction inconsistency. These are design
priorities, not production incident severity.

## Findings

### P1-1: The Introduction Outranks The Evidence

**Viewport:** 1440x900 and 1440x1000; also affects the mobile reading sequence.
**Selectors:** `.hero-inner`, `.signal-workbench`, `.hero-footnote`,
`#projects.section`, `#projects .section-heading`, `.work-toolbar`,
`.project-tabs > button`, `.project-panel`.

The hero ends at approximately document y=882. The selected project panel does
not begin until y=1380, and its evidence figure starts around y=1423. Thus a
900px-tall desktop first screen has essentially no next-section cue. After
scrolling, another approximately 500px of manifesto, whitespace, filters, and
124px-tall tabs precedes the actual study. On mobile, the default project figure
begins around y=1767. This is a polished introduction followed by another
introduction: "useful systems" and "Whole systems" repeat the positioning
before showing enough of the work to substantiate it.

**Change:** Keep the oversized name and meaningful architecture study. Compress
the handoff into Work: make its heading a shorter editorial index, reduce the
tab rail from 124px toward 80-88px, and tighten the top padding and heading gap
specifically in `#projects`. Reclaim some hero diagram/footer whitespace if
needed; do not solve the issue by shrinking all typography. Give the first
study, rather than the second manifesto, the next dominant visual beat.

**Acceptance:** At 1440x900 the next study is visibly signposted in the opening
screen; after one viewport of scrolling its title and evidence are together
and readable. A useful target is a project-panel start near y=1100 or earlier,
without removing the signature systems diagram or adding a decorative hero.

### P1-2: Mobile Preserves Diagram Geometry At The Cost Of Meaning

**Viewport:** 390x844, `@media (max-width: 600px)`.
**Selectors:** `.signal-map`, `.node-index`, `.signal-node strong`,
`.signal-node small`, `.signal-footer > p`, `.signal-label`.

Computed stage metadata is 7px, stage names are 11px, and the explanatory
sentence is 10px. The clarifying stage subtitles disappear entirely. In the
live first fold, "Human-guided AI" and "Reviewed outreach" nearly touch across
the column boundary. A visitor can see a technical motif but cannot comfortably
inspect the reasoning that makes it distinctive. This is not a clipping bug;
it is a small-screen information hierarchy failure.

**Change:** Recompose the diagram at this breakpoint. Three compact vertical
rows, or another layout with a full-width selected-stage explanation, would
preserve its content with 13-14px stage names and 11-12px secondary labels.
Keep the actual project vocabulary and visible review boundary. Remove a
duplicated intro sentence or move detailed material below the opening identity
if necessary, instead of forcing desktop geometry into 346px of content width.

**Acceptance:** At 390px, the input, intelligence, and human-review relationship
can be read without zooming. Stage labels have clear separation, and selection
changes a readable explanation. Do not increase diagram chrome or add motion
to compensate for tiny type.

### P2-1: The Real Workflow Screenshot Is Present But Not Inspectable

**Viewport:** 1440px desktop and especially 390px mobile.
**Selectors:** `.project-visual`, `.preview-content > img`, `.preview-expand`,
`#dialog-preview > img`; source is `assets/outreach-workflow.webp`.

The authentic 1309x466 workflow is displayed inside a 597x250 desktop image box
and a 314x210 mobile box. With `object-fit: contain`, its actual mobile content
is only approximately 314x112, surrounded by roughly 98px of dark letterboxing.
The labels become texture. This makes the strongest real artifact feel less
substantial than the clean but explanatory diagrams elsewhere. The tiny
northeast-arrow expansion control reads more like an external link than a way
to inspect the image.

**Change:** Respect the image's intrinsic aspect ratio instead of reserving
210px of height on mobile. Show an intentional, legible detail of one meaningful
branch, with the complete workflow available through the existing dialog. An
in-page crop can use the existing asset; no invented dashboard or replacement
illustration is needed. Make the image itself open the preview and use a clear
expand affordance with a 44px hit area. Label the branch being examined in the
caption, not just the software used to draw it.

**Acceptance:** The default view communicates one concrete routing decision at
390px; the complete graph remains available and uncropped in the expanded
view. No large dark placeholder-like space surrounds a tiny graph.

### P2-2: The Most Custom Engineering Content Is Visually Demoted

**Viewport:** 1440px desktop and 390px mobile, selected project view.
**Selectors:** `.project-evidence`, `.project-description`, `.engineering-notes`,
`#case-notes`, `.system-diagram`, `.diagram-node`, `.project-flow`.
**Rendering source:** `renderPreview()` in `js/visuals.js`.

Repository counts receive prominent 32px figures, while the specific decision
that distinguishes this work is hidden in collapsed Engineering notes. For
outreach, the review gate and rechecking recipient/prior-send state are more
persuasive than "12 workflow exports / 5 dashboard views." Several other
studies use the same vertical boxes plus another horizontal process strip:
architecture is explained twice, while concrete evidence of judgment is
available only after interaction. The result feels custom at the entrance but
more like a reusable project-explorer template in the detail.

**Change:** Promote one sourced decision and its limitation into the visible
project summary or evidence caption. For outreach, explicitly foreground the
approval/send boundary. For retrieval, show how graph, vectors, and literature
converge rather than presenting every study as four identical linear boxes.
Keep the honest repository counts but make them supporting metadata. Reuse the
existing project-note text; do not manufacture outcome metrics or pretend the
explanatory diagrams are product screenshots.

**Acceptance:** A visitor who never opens Engineering notes can identify one
nontrivial decision and the prototype's scope. Switching between forecasting,
retrieval, and automation changes the visual explanation, not merely its labels.

### P2-3: The Added Portrait Behaves Like A Remote Avatar, Not Identity

**Viewport:** 1440px desktop and 390px mobile.
**Selector:** `.hero-portrait`.

The portrait is now correctly present: 96px on desktop, 64px on mobile. However,
the square source contains a whole illustrated scene. Fitting that scene into
a circle leaves the face only a small portion of an already small image. On
desktop it sits at the far right, visually detached from the name and the
introductory statement. It checks the presence requirement but adds limited
recognition or authorship.

**Change:** Keep it small, but use a tighter head-and-shoulders framing of the
same portrait. Relate it to the name baseline or identity metadata, with a
deliberate shared alignment. Preserve the larger, fully contextual illustrated
portrait in About. This does not call for a giant portrait, new imagery, or a
split-screen hero.

**Acceptance:** At 390px the portrait reads as a recognizable person rather
than a miniature poster; at 1440px it is clearly part of the identity grouping.

### P3-1: Motion's Actual Pause State And Control State Disagree

**Viewport:** Desktop and mobile, ordinary motion preference.
**Selectors:** `.signal-workbench.is-paused`, `.route-trace`, `.signal-pause`.
**Source:** `script.js` focus handlers near lines 267-269.

After selecting a study or node, focus pauses the route animation, but the
control continues to say "Pause architecture animation" with
`aria-pressed="false"`. This was verified live: computed animation state was
`paused` while that label and pressed state were unchanged. The first explicit
pause click consequently can produce no visible change. It weakens the
cause-and-effect of an otherwise restrained, appropriate signature motion.

**Change:** Distinguish temporary focus suspension from user-requested pause
in the control's visual/accessible feedback, or remove redundant implicit
suspension while retaining the explicit pause, visibility, and reduced-motion
handling. Keep the static path understandable without motion. Do not add more
ambient animation.

**Acceptance:** The pause control accurately describes the action it will take
and provides observable feedback. Reduced motion stays static and fully usable;
the live check confirmed it currently removes route animation correctly.

## Overall Judgment

This is a coherent, credible direction with a distinctive editorial entrance,
good typographic restraint, and a genuinely relevant interaction idea. It is
not yet equally distinctive at the project-evidence level. The highest-impact
next pass is an evidence-first composition pass: shorten the repeated preface,
make one actual artifact inspectable, and put a real engineering decision in
the default reading path. More effects, 3D, a framework migration, gradient
decoration, or larger generic illustrations would not address that gap.

## Verified Non-Issues And Limits

- Both portraits loaded after scrolling and decoding; no missing-asset finding.
- No horizontal page overflow at 390px. The mobile contact email and controls
  fit; no email-overflow finding.
- The name remains prominent and legible on mobile. Do not shrink it merely to
  create a conventional centered hero.
- The graphite/chartreuse hero, cobalt work accents, full-width bands, and
  two-family type system are consistent. No palette replacement is needed.
- Reduced-motion treatment works; continuous flow is subtle. The finding is
  control-state consistency, not a request for additional animation.
- External destinations, all keyboard paths, and every project/filter
  permutation were not exhaustively tested. This is a visual design review,
  not a complete functional or factual audit.
- No application, CSS, JS, asset, or test files were changed. This document is
  the only review file written; browser screenshots were inspected in memory.
