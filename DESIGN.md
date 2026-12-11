# Systems Atlas

## Visual Thesis

A precise, editorial engineering portfolio: oversized human identity, quiet
white space, graphite, electric blue, and a purposeful chartreuse signal that
travels through real project architectures.

## Content Plan

1. Identity: Yahya Menkari, AI & Big Data Engineer, based in Morocco.
2. Signature: switch between three real architecture studies, from input to output.
3. Proof: six projects, with source-linked results, working previews, decisions,
   limitations, and a compact stack-to-stage explorer.
4. Capabilities: group technical tools by the work they make possible.
5. Background: research, education, international experience, both CVs.
6. Contact: email, professional profiles, and a distinct freelance/Upwork option.

## Interaction Thesis

- A short typographic entrance introduces the person before the system.
- Trace a meaningful input/process/output path; visitors control which real
  project and architecture stage they inspect. No random particle background.
- A scroll-aware section indicator and restrained reveals establish reading
  rhythm. Project and stack selections are click/keyboard-driven and never
  overwritten on hover. Reduced motion removes transitions and continuous flow.

## Directions Considered

- **Research journal:** credible and highly legible, but too close to the old
  document-like treatment; retained its evidence discipline.
- **Immersive 3D lab:** memorable, but an unnecessary rendering dependency for
  the actual project evidence and recruiter workflow; not selected.
- **Systems Atlas (selected):** technical diagrams are the visual language,
  and the engineering work itself becomes the interaction. Strong identity
  without pretending a schematic is a running AI product.

## Design System

- Typography: self-hosted Space Grotesk for display and body, IBM Plex Mono for
  metadata. Two families. No negative letter spacing or viewport-scaled fonts.
- Color: graphite `#181b1a`, paper `#f8faf9`, white `#ffffff`, cobalt `#204ce5`,
  chartreuse `#d5f876` on graphite; readable neutral secondary text. Light/dark
  modes share geometry and use explicitly paired foreground/background tokens.
- Composition: unframed full-width bands; constrained 1280px inner grid;
  24/40/64/96px vertical rhythm. No repeating floating section cards.
- Components: 4px tools, 8px menus/dialogs, 44px touch targets, underlined active
  tabs, native details/select/range/dialog controls. Icons use the existing SVG
  sprite with Lucide-style line geometry, not PNG logo downloads.
- Responsive: 360/390px single-column; 768px compact; 1024px two-column exhibits;
  1440/1920px expanded composition, with bounded line length.
- Motion: 180ms controls, 450ms entrances, subtle connector flow only in the
  visible hero. No scroll hijacking, cursor replacement, autoplay video, or
  continuous offscreen rendering. Static, fully usable reduced-motion state.

## Engineering Decisions

The owner subsequently authorized React/Vite/TypeScript where beneficial.
The migration replaces manual DOM synchronization and duplicated fallback
content with typed components, one project-data source and a tested reducer.
It retains the approved visual design and native CSS/Web Animations motion;
Tailwind, Motion and component collections were not added without a concrete
need. The framework improves maintainability rather than serving as a visual
redesign in itself.

React renders the page at build time and hydrates it in the browser. Only
static `dist/` files are hosted on free GitHub Pages; no Node server runs in
production. Self-host fonts and retain original asset URLs and bytes. External
services remain links, not runtime APIs. The correct `/yahya-portfolio/` base
and a manual, owner-approval-gated Actions workflow preserve the public URL.

The default outreach case is useful without JavaScript. All remaining project
summaries and source links are also present in HTML, with native expandable
fallbacks. Effects never gate access to content. Medical work is explicitly a
prototype, not validated clinical advice; notebook work is labeled exploratory.

## References And Interpretation

OpenAI frontend-skill guided the unified full-bleed composition and restraint.
UI/UX Pro Max's personal-portfolio guidance supported storytelling, Swiss
hierarchy, visible focus, and purposeful motion. Its initial aggregated search
misclassified the layout as documentation, so that layout/palette was rejected
after a focused product search.

Vercel's interface guidelines inform keyboard, animation, and performance
discipline: https://vercel.com/design/guidelines
Design engineering reference: https://vercel.com/for/design-engineering
Awarded editorial/creative portfolios were surveyed for pacing, not copied:
https://whomadethework.co.uk/awards/awwwards/

## Evidence Rules

No invented achievements, client claims, or runtime AI output. Forecast points
come from the repository sample, not generated decoration. Counts describe
repository structure, never business impact. Diagrams describe the source
architecture; source limitations remain visible in engineering notes.
