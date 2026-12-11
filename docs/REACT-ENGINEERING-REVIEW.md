# React Engineering Review

Reviewed 2026-12-11. Static source/build-output review only; no browser suite,
new build, workflow dispatch, publication, push or settings change. Only this
report was authored. App, config, scripts and tests were left untouched for the
main implementation to fix. No P0/P1 finding was identified in this review.

## Findings

### 1. P2: Project Cross-Links Scroll Without Moving Keyboard Focus

References: `src/App.tsx:43`, `src/App.tsx:45`, `src/App.tsx:51`,
`src/components/ProjectExplorer.tsx:76`,
`src/components/StaticSections.tsx:147`.

The shared project-link handler cancels native anchor navigation, changes the
selected case and URL, then only calls `scrollIntoView`. Neither the destination
section nor its heading is focused. For example, keyboard activation of Explore
the research in About scrolls to the weather case while focus remains on the
off-screen About link. The next Tab continues from About rather than from the
newly displayed project. This is a source-proven control-flow issue, not a
claim that a browser reproduction was run.

Main fix: after the selection commits, focus a stable destination such as the
project heading with `tabIndex={-1}` and `focus({ preventScroll: true })`, while
retaining the existing motion-aware scroll. This must work on compact layouts
too: the panel currently loses its tabIndex there. Preserve modified-click
behavior, and handle activating a cross-link to the already-selected case.
Ask the browser-suite owner to cover keyboard focus and the subsequent Tab at
both desktop and compact widths; no duplicate browser run was made here.

### 2. P2: Prerender Insertion Interprets Rendered Text As A Replacement Pattern

References: `scripts/build.mjs:13`, `vite.config.ts:31`.

Both production and development insert `render()` as the string replacement
argument to `String.replace`. That argument interprets dollar substitution
tokens rather than inserting the rendered HTML literally. A read-only Node
reproduction using React's actual `renderToString` returned:

```text
Rendered React fragment: <p>Literal $$</p>
Inserted by current code: <div id="root"><p>Literal $</p></div>
Required literal output: <div id="root"><p>Literal $$</p></div>
```

Thus valid content containing `$$` is silently changed before hydration; the
client still renders the original text. Other tokens such as `$&` can reinsert
the placeholder and fail verification. Current baseline text did not trigger
this issue, so this is a content-triggered renderer defect, not an observed
mismatch in the current build. The verifier checks professional section text,
but not every project description, so it is not a general defense against this
corruption. See the documented
[replacement-string semantics](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_string_as_the_replacement).

Main fix: use a callback replacement in both locations, for example
`template.replace('<!--app-html-->', () => render())`. Add a focused regression
covering literal dollar tokens in rendered project content and assert that
server HTML preserves them exactly. No source or test fix was applied here.

## SSR And Hydration

`src/entry-server.tsx:6` and `src/main.tsx:8` render the same StrictMode/App tree.
`src/App.tsx:14` starts unenhanced with the shared reducer initial state;
`src/hooks/useMediaQuery.ts:4` also starts deterministically rather than reading
the browser during render. Query restoration and media changes occur in effects.
Header theme state starts null; the head theme script changes the document
element outside the hydrated root. No additional initial server/client mismatch
was identified from those paths. Matching initial markup is required by
[React's hydration contract](https://react.dev/reference/react-dom/client/hydrateRoot#caveats).

Independently parsed the existing `dist/index.html` root and compared it with a
fresh render from the existing `.prerender/entry-server.js`, using parse5
fragment serialization on the latter. They matched exactly. This is a useful
static consistency check, not browser hydration acceptance or a new source build.

## State Consistency

`src/state/explorer.ts:25` keeps the selected project inside the active filter;
cross-links explicitly reset the filter. Per-project technology selections are
stored independently, and tool/hour updates clamp finite integer values.
`src/components/ProjectExplorer.tsx:67` shares forecast state with the inline and
dialog previews. `src/data/types.ts:29` validates URL project IDs against a fixed
allowlist, including rejecting inherited object names. No additional reachable
state inconsistency was identified in the current UI dispatch paths.

## Focus And Dialogs

Beyond finding 1, desktop tab navigation explicitly focuses the next tab
(`src/components/ProjectExplorer.tsx:47`). Dialog opening uses native modal
behavior, close synchronizes React state, and the explorer restores the connected
opener or expand button (`src/components/PreviewDialog.tsx:10`,
`src/components/ProjectExplorer.tsx:62`). Escape handling for navigation and
resume disclosure restores focus where implemented. Actual focus trapping,
responsive transitions and native dialog behavior remain the browser agent's
responsibility; this review does not certify them.

## Side-Effect Cleanup

No unmatched subscription or timer was identified. App popstate handlers and
the enhanced marker have cleanup (`src/App.tsx:27`, `src/App.tsx:32`). Media
listeners, page observers and animations are removed/cancelled
(`src/hooks/useMediaQuery.ts:10`, `src/hooks/usePageMotion.ts:22`). Header scroll
listeners, observers and pending RAF are cleaned (`src/components/Header.tsx:52`).
Hero visibility/disclosure listeners are removed (`src/components/Hero.tsx:19`,
`src/components/Hero.tsx:41`). Clipboard requests are invalidated on cleanup and
their reset timer is cleared (`src/components/StaticSections.tsx:183`).

## Subpaths And Failure Fallback

The configuration, generated asset/project helpers, Vite base and head metadata
retain `/yahya-portfolio/` and the existing `gautax.github.io` public URL
(`src/config.ts:1`, `src/lib/urls.ts:4`, `vite.config.ts:38`, `index.html:12`).
URL updates begin with the current URL and preserve unrelated query parameters.
No current root-relative asset escape was found.

The prerendered default case plus the native five-case project directory provide
content when the client entry cannot load. Controls requiring JavaScript are
hidden until enhancement, and fallback navigation/disclosures remain available
(`src/components/ProjectExplorer.tsx:15`, `styles.css:27`). A no-JavaScript deep
query still shows the default case and directory, not a separately prerendered
selected case; that is a static fallback limitation rather than a hydration bug.

## Build Security

The renderer is emitted into `.prerender`, outside the published `dist` tree
(`scripts/build.mjs:9`). No backend runtime, dynamic HTML injection sink, query-
driven file access or confirmed credential leak was identified. Commands use
`execFileSync` rather than a shell. Vite disables the implicit public directory
and copies the explicit assets directory only for the client build
(`vite.config.ts:15`, `vite.config.ts:39`). No filesystem links were found in the
current assets/dist trees during inspection.

Independently ran the read-only `scripts/verify-dist.mjs`: it passed prerendered
HTML, canonical URL, professional section text, link/path checks and all 12
original asset hashes. Missing template markers, render errors and verification
errors propagate as build failures rather than being caught and published as
success (`scripts/build.mjs:7`). A failed build can leave a partial local dist;
only successful, verified output is suitable for publication.

Residual hardening, not an observed leak: verification does not recursively
inventory every extra output file, validate CSS dependency URLs, or resolve
symlinks for its lexical path checks. The recursive asset copy assumes trusted
source assets. Keep secrets/server output out of that directory; consider an
output inventory and symlink policy if the asset ingestion boundary expands.

## Verification Limits

The reported passing typecheck/build and 18 unit tests are the supplied baseline;
they were not rerun here. No browser or new build output was produced. The
read-only checks above and the literal-replacement reproduction were independent.
Twenty reviewed implementation/config/style files were hash-checked unchanged
across the focused verification window. The two findings are left for the main
implementation, with no app/config/test modifications in this review.

## Follow-Up Review: Both Findings Resolved

Re-reviewed 2026-12-11, limited to the two reported fixes. This status supersedes
the original open-finding disposition above; the initial review is retained as
history. No additional finding was identified in the reviewed changes.

### Finding 1: Resolved In Source

`src/App.tsx:47` commits the reducer selection with event-boundary `flushSync`
before `src/App.tsx:52` focuses `project-title` with `preventScroll: true`; the
motion-aware section scroll follows. The call is in the navigation event
handler, not render or an effect, consistent with
[React's flushSync guidance](https://react.dev/reference/react-dom/flushSync#im-getting-an-error-flushsync-was-called-from-inside-a-lifecycle-method).
`src/components/ProjectExplorer.tsx:77` gives the heading `tabIndex={-1}`
unconditionally, so the focus target is available at both layout breakpoints.

Focus is requested directly on every ordinary activation, not via an effect
depending on a changed project ID. Consequently same-project cross-links also
take this path. Modified/non-primary clicks still return before interception
(`src/App.tsx:45`), and cross-links continue to reset the filter. The original
missing-focus and stale-selection ordering concerns are addressed. Native focus
and subsequent Tab behavior were not browser-tested in this follow-up.

### Finding 2: Resolved In Source

`scripts/static-html.mjs:3` inserts rendered HTML using a callback replacement,
so dollar tokens are returned literally. Its missing-marker check fails closed
at line 2. Production (`scripts/build.mjs:13`) and development
(`vite.config.ts:32`) both call this shared helper, removing the duplicated
unsafe insertion. `scripts/static-html.d.mts:1` declares the string contract for
the TypeScript/Vite import.

`tests/static-html.test.mjs:7` covers actual React `renderToString` output
containing the original literal dollar-token cases; its missing-marker test
starts at line 13. `package.json:10` includes the new `.test.mjs` suite in the
normal test command. The original substitution defect is addressed at both
insertion sites.

### Follow-Up Verification

An independent dependency-free Node 24 check passed literal preservation for
`$$`, `$&`, prefix/suffix tokens, `$1` and `$<group>`, plus missing-marker
rejection, using the actual shared helper without writing files.

Independently reconfirmed 2026-12-11 after dependency installation completed,
using Node 24.22.3. The earlier transient dependency blocker no longer applies.

#### Unit Tests

```powershell
node --experimental-strip-types --test tests/*.test.ts tests/*.test.mjs
```

Passed: 20 tests, 0 failures, 0 skipped. This includes the actual React
`renderToString` literal-token regression and missing-marker rejection, along
with deployment, content/asset and explorer-state checks.

#### Typecheck

```powershell
node node_modules/typescript/bin/tsc --noEmit --incremental false
```

Passed with exit code 0 and no diagnostics. Emission and incremental output were
disabled to keep this verification read-only.

Both findings remain resolved. The successful production build remains the
owner's reported result; it was not rerun here. No dependency installation,
build or browser suite was run. Only this report was edited; app, config,
scripts and tests remain untouched.
