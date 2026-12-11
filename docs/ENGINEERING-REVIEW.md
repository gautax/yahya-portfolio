# Independent Engineering Review

Static review of the in-progress Systems Atlas redesign on 2026-12-11. Read
`index.html`, `styles.css`, `script.js`, `js/projects.js`, `js/case-notes.js`,
`js/visuals.js`, and `DESIGN.md`. References reflect the live files checked around
00:48 Africa/Casablanca; the main agent is still editing them.

No application files were changed. No browser, screenshots, Lighthouse run,
deployment, or external project-repository audit was performed by this reviewer.
Source-level Node checks are distinguished from browser verification below.

## Findings

No P0/P1 issue identified in this scope. P2 means a functional/accessibility
defect worth fixing before sign-off; P3 means a smaller, bounded defect.

### E1. P2: Opening the mobile menu skips its links in forward tab order

**Location:** [index.html:48](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:48), [script.js:41](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:41).

At widths up to 600px, the navigation is hidden until opened. Its DOM position
precedes the menu button, and the opening handler changes visibility without
moving focus. Opening with Enter/Space leaves focus on the button; the next Tab
moves into the page rather than into the newly revealed menu. Shift+Tab can
reach the links, but that is an unexpected reverse traversal.

**Fix:** Put the disclosure button before its controlled navigation in DOM order,
or explicitly focus the first link when opening. Preserve the existing Escape
focus restoration. A modal-style focus trap is not necessary for this disclosure.

**Verify:** At 390px, open using only the keyboard and reach Work with forward
navigation; Escape should close the menu and return focus to its button.

### E2. P2: Project cross-links do not encode the project destination

**Location:** [index.html:97](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:97), [script.js:194](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:194), [script.js:247](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:247).

The forecasting, retrieval, cloud, and research cross-links all use
`href="#projects"`; their identity exists only in `data-project-link`. From a
fresh page, context-menu "Open link in new tab" on the forecasting link opens
the default outreach project, because that action does not execute the click
handler. The hero link has the same problem after changing its study: only its
dataset is updated. The delegated handler also changes the current page for
modified clicks instead of leaving native new-tab behavior alone.

**Fix:** Supply real project-specific hrefs, such as
`?project=weather#projects`, and update the hero href with its selected study.
Enhance only unmodified primary clicks. Keep a meaningful HTML-directory
destination for the no-JavaScript path if project-specific fallback navigation
is required; a query parameter alone does not select content without JavaScript.

**Verify:** Context-menu open and Ctrl/Cmd-click should open the named project
without changing the original page. A normal click must still reset an
incompatible filter and select that project.

### E3. P2: The unenhanced hero animates indefinitely without a pause control

**Location:** [styles.css:113](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:113), [index.html:60](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:60), [index.html:63](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:63).

The seven-second trace animation runs unconditionally in CSS, but its pause
control is inside `.enhanced-only`. If JavaScript is disabled, blocked, or a
module fails, motion continues with no available pause. The three stage buttons
also remain enabled and focusable despite having no behavior; the script's
`node.disabled = false` has no corresponding initial disabled state in HTML.

**Fix:** Make the fallback trace static and enable its animation only after
successful enhancement. Initially disable the stage buttons, or render them as
noninteractive content until their handlers are installed. Retain the existing
reduced-motion override.

**Verify:** With JavaScript disabled and normal motion preferences, the diagram
is static, has no dead controls in the tab order, and its text remains readable.
Repeat with a deliberately unavailable module, not just disabled JavaScript.

### E4. P2: Resume-popup focus inherits a nearly invisible light-theme color

**Location:** [styles.css:74](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:74), [styles.css:93](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:93), [styles.css:31](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:31).

The hero sets `--focus: var(--signal)`. The resume popup switches its background
to `--surface` but inherits that focus token. In light mode, its PDF-link outline
is `#d5f876` against white, approximately **1.20:1** contrast. The ring intended
for the graphite hero is consequently difficult to distinguish on the popup.

**Fix:** Give `.resume-options` a surface-appropriate focus token, for example
`--focus: var(--accent)`, without changing the hero's other focus indicators.

**Verify:** Open the resume disclosure and Tab through both links in light and
dark themes; their outlines should remain distinct from the popup surface.

### E5. P3: Returning to the browser tab loses the offscreen pause state

**Location:** [script.js:272](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:272), [script.js:301](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:301).

IntersectionObserver sets `is-outside` when the hero leaves the viewport. The
visibility-change listener independently overwrites that same class using only
`document.hidden`. Scroll below the hero, switch away, and return: the listener
removes `is-outside` even though the hero is still offscreen. Without another
intersection change, its animation can remain running. A source-level execution
of the actual listener confirmed that it clears a preexisting offscreen class.

**Fix:** Store the latest intersection state and derive animation eligibility
from both visibility and intersection, rather than letting two listeners
overwrite each other's state. Preserve manual pause and reduced-motion behavior.

**Verify:** After leaving the hero and switching tabs twice, its animation stays
paused until it intersects the viewport again. This is a bounded wasted-motion
defect, not evidence that it caused the reported Lighthouse long task.

### E6. P3: Enhancement display rules override the print exclusions

**Location:** [styles.css:28](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:28), [styles.css:152](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:152), [styles.css:471](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:471).

The enhanced display selectors have specificity `(0,2,0)` and `!important`.
Print exclusions such as `.project-tabs`, `.mobile-project-picker`,
`.preview-expand`, and `.copy-email` have `(0,1,0)` and `!important`. Earlier
enhancement rules therefore win despite the print block appearing later.
Depending on print width, tabs or the picker survive, and enhanced icon buttons
also defeat their intended exclusion.

**Fix:** Match the enhancement selector specificity in the print overrides,
including a print-scoped `[data-enhanced="true"] .enhanced-only` exclusion.
Keep the existing printed fallback-directory rule.

**Verify:** Print preview after enhancement at both narrow and wide page widths
contains project content, not interactive selectors or expand/copy buttons.

## Performance Check

The following Lighthouse 12.8.2 / existing Chrome 159 measurements were supplied
by the user, not reproduced here:

| Run | Performance | LCP | FCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- |
| Mobile | 77 | 2.2s | 1.6s | 920ms | 0.029 |
| Desktop | 71 | 0.5s | 0.4s | 840ms | 0 |

Additional supplied trace totals: script evaluation 96ms, style/layout 878ms,
Other 2066ms, and one approximately one-second unattributed long task.

**No static smoking gun found for those layout/TBT totals.** The earlier
`stroke-dashoffset` loop was a concrete non-composited repaint source, consistent
with the supplied audit warning, but a repaint source is not by itself proof of
878ms of layout or the unattributed task. During this review the main agent
replaced it with an absolutely positioned packet animated using `transform`
([styles.css:308](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:308)).
That removes the specific dash-offset mechanism; compositor promotion and the
actual performance gain still require measurement. E5 remains applicable.

The current scroll-progress implementation caches body height with
ResizeObserver ([script.js:312](E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:312)),
so the earlier per-scroll `scrollHeight` read is no longer a current finding.
There is no layout-property animation, continuous JavaScript rendering loop,
canvas, runtime API request, backdrop blur, or repeated geometry-read/write loop
in the reviewed code. Project rendering performs bounded DOM replacement on
selection; reveals are one-shot opacity/transform effects. These do not establish
the missing long-task attribution.

**Handoff to the browser-QA owner:** Rerun once Chrome and other automation are
idle, keeping throttling, flags, URL, and viewport consistent. Inspect the actual
long-task/style-layout trace before assigning a cause; if the regression
persists, compare the current packet enabled versus disabled under those same
conditions. No additional browser automation was started for this review.

## Correctness Check

Source-level Node checks passed for six project entries: stack/stage lengths
match, every referenced flow stage is in bounds, case notes exist, all three
hero studies reference real projects and contain three nodes, and all 24 forecast
values are finite. Project/notes/visual modules link and evaluate without syntax
errors in the data checks. `script.js` passed syntax and module-link checks, not
a full DOM integration test. Local preview-source assets and the listed image/font/PDF
resources exist. External destination availability was not tested.

## Progressive Enhancement Check

The outreach panel, five other summaries/source links, native details, both
resumes, contact address, and navigation exist in HTML. The enhancement flag is
set after initialization, so module failure does not hide the fallback project
directory. E2 and E3 describe the remaining destination/control defects; no
framework or backend is needed to resolve them.

## Keyboard, Theme, And History Check

Tabs have roving tabindex and horizontal arrow/Home/End handling; filtering keeps
a visible project selected. Selection changes update the picker, tab semantics,
and URL. Project identifiers are checked with `Object.hasOwn`; the URL updater
preserves unrelated query parameters and the hash. `replaceState` deliberately
does not create a Back entry per project selection; that is not itself a bug.
The popstate handler restores the requested project and clears incompatible
filters. E2 concerns native link destinations, not query-based startup selection.

Stored theme reads/writes are guarded against storage exceptions and toggle
labels follow the current theme. Native modal opening, Escape handling, and
opener restoration are present. E1 and E4 are the concrete focus findings;
assistive-technology announcements and real focus traversal remain browser-QA
checks, not claimed passes from this static review.

## Responsive CSS Check

The project selector and panel semantics use the same 850px breakpoint. Narrow
layouts switch the project overview, notes, flow, and background into stacked or
two-column arrangements; image dimensions and minmax tracks constrain content.
No additional screen-overflow bug is established statically. E6 is a definite
cascade failure in the alternate print presentation. Viewport fitting, zoom,
native-picker behavior, and portrait/text clearance remain with the existing
browser-QA owner; no screenshot assertions are made here.

## Reduced Motion Check

The reduced-motion media query disables CSS animation, transitions, and smooth
scrolling. JavaScript checks the media query before starting panel, reveal, and
hero animations. Changing that preference while a short Web Animation is already
running does not cancel that in-flight effect, but no continuing reduced-motion
loop was found. E3 is the normal-motion, no-JavaScript fallback problem, not an
absence of a reduced-motion stylesheet.

## Maintainability Check

The buildless implementation and separation of data, notes, rendering, and
interaction are appropriate to this portfolio. The validated stack/stage data
does not justify replacing its model. E6 demonstrates a specific cost of broad
important display rules; fix that cascade locally. The HTML fallback and module
data are intentionally duplicated, so keep fallback summaries aligned when
changing project facts. No framework migration or broad refactor is recommended.

## Security Check

No backend endpoint, runtime fetch/XHR/WebSocket, embedded API credential, or
executable third-party dependency was found in the reviewed files. API/service
names describe projects; they are not portfolio integrations. The only remote
URLs are links, metadata, and source references. External new-tab links use
`rel="noreferrer"`, including dynamically created project links.

Project IDs from the URL are checked against local data before selection; normal
project text uses `textContent`. Existing `innerHTML` templates interpolate
repository-owned labels, diagrams, URLs, and fixed icons rather than visitor
input. No present injection path was identified. Do not feed future URL/form/API
content into those templates without changing that trust boundary. Hosting
headers, original linked repositories, and PDF internals were outside scope.
