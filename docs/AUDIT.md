# Independent Baseline Audit

Reviewed: 2026-12-11 (workspace date). Scope: technical and recruiter review, not implementation changes or credential certification.

## Evidence And Limits

- Captured and read the seven files present at audit start: `index.html`, `styles.css`, `script.js`, both PNGs and both PDFs. Initial hidden-file enumeration found no documentation, package/build/deployment configuration, tests, sitemap, robots file or Git metadata.
- Read the PDF skill before extraction; extracted text and link annotations, inspected metadata, and rendered both complete one-page CVs in memory. Compared all five supplied original CV variants; no extraction/render files were created.
- Inspected supplied screenshots: `desktop.png` (1440 x 3843) and `mobile.png` (390 x 5465), under `C:/Users/pc/.codex/tools/frontend-engineering/artifacts/`. They show the default light-theme/outreach state, not every interactive state.
- Ran JavaScript syntax, project-data consistency, HTML reference and color-contrast checks. Browser connection failed before a session was available; no fresh browser, screen-reader, Lighthouse, zoom or interaction test is claimed.
- Read public project pages and selected forecasting artifacts; checked deployed URLs read-only. A CV or author-owned README corroborates a claim's provenance, not independent employment, credential, clinical or benchmark validation. No push or deployment was performed.

## Findings By Severity

No critical issue identified within this scope. High findings affect core recruiting access or delivery; medium findings need resolution in the redesign.

1. **High - Initial image payload is disproportionate.** `index.html:45,102` loads the same 2,458,902-byte, 1254 x 1254 PNG for a 39/48px avatar and the larger portrait. The eager avatar defeats the later image's lazy-loading benefit for transfer; caching may reuse the file, so this is not necessarily two downloads. No responsive image variants exist. Preserve the original, but plan optimized, appropriately sized derivatives. This is a measured file-size risk, not a measured LCP failure.

2. **High - Core project discovery is only partially progressively enhanced.** `index.html:67-88` contains full details for outreach only; the other five projects live in `script.js:39-165`. Without JavaScript, filters/tabs/select/expand remain inert, while `<noscript>` offers external links but no equivalent case studies. At <=560px, CSS hides navigation behind a JavaScript-only menu (`styles.css:317`); a failed script with JavaScript enabled also gets no `<noscript>` fallback. Render all core project content and usable navigation first, then enhance it.

3. **High - The two advertised CV formats silently select different regional contacts.** ATS page 1 lists `+212 613397604`; visual page 1 lists `+359 887 916 980`. Their labels describe format, not country. Neither number is proven wrong, but recruiters receive inconsistent contact information. Confirm the intended primary/alternate numbers and regional CV policy before replacing either file; do not infer current location from a dialing code.

4. **Medium - Forecasting claims conflate research and application scope.** `index.html:104` and `script.js:76-86` repeat the CV's 43 engineered features and MAE 2.34 / RMSE 3.05 / R^2 0.91. The public [deployed-model metadata](https://raw.githubusercontent.com/gautax/Weather-Forcasting-Using-ML/main/models/metadata.json) instead declares **42 inputs**, consistent with its [feature schema](https://raw.githubusercontent.com/gautax/Weather-Forcasting-Using-ML/main/models/feature_columns.json). The [author's write-up](https://medium.com/@yahya.menkari/from-raw-weather-station-data-to-24-hour-forecasts-building-an-end-to-end-ai-forecasting-system-c73472605fa1) distinguishes a single temperature prediction 24 hours ahead from the later t+1...t+24 application. These may be legitimate different stages, not false claims. Explain the distinction and attach evaluation split, units, target/horizon, baseline and reproducible artifact before presenting the metrics as final-app performance.

5. **Medium - Contact-section keyboard focus has insufficient contrast in light mode.** The global outline is `#176c50` (`styles.css:32`), but contact uses fixed `#173e2d` (`styles.css:229`): computed contrast **1.87:1**, below the 3:1 threshold for the authored focus-state cue. Add a section-aware focus token. Default muted text pairs tested at 5.82:1 light and 7.93:1 dark; this is not a blanket text-contrast failure. See [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

6. **Medium - CV extraction is parser-mode dependent; the ATS label is unvalidated.** With pypdf 6.21.4, ATS layout extraction returned **0 characters**, although ordinary extraction returned 3,248 and pdfplumber 0.11.9 recovered the content. Visual layout extraction omitted the name/contact block, education and several bullets despite visible rendering; its two-column text also interleaves in pdfplumber. Do not call either universally unreadable or ATS-certified. Test target ATS ingestion and reading order; a clean single-column export is the future fallback.

7. **Medium - Projects cannot be reliably bookmarked, shared or compared.** `script.js:278-391` stores selection/filter state only in memory; every project shares `#projects`, and reload/back cannot restore the selected case study. Only one project's detail exists at once, making six-project review laborious, especially on mobile. Use stable project URLs/anchors and visible summaries; retain optional filtering and stack exploration as enhancements.

8. **Medium - Menu dismissal lacks explicit focus restoration.** On mobile, Escape calls `closeMenu()` (`script.js:20-36`), which hides navigation even when focus is inside it, without returning focus to the toggle. Specify that return path and test keyboard order across breakpoints. Preserve the existing native modal rather than assuming it is broken: `showModal()`/Escape behavior and opener restoration still need live verification.

9. **Medium - Per-project SEO, previews and printable evidence are incomplete.** `index.html:3-14` has a useful title, description, language and viewport, but no canonical URL, Open Graph/Twitter metadata, favicon or structured profile data. Five full case studies are not in the initial HTML; rendering-capable search engines may execute JavaScript, but rich previews, basic extractors and print output are weaker. No print stylesheet exposes all projects/closed skill details. Add truthful metadata and static case-study content; sitemap/robots are enhancements, not evidence that current indexing is blocked.

10. **Medium - Detailed engineering claims exceed the evidence shown locally.** `script.js:39-165` claims approval gates, verification, deployment, 768D embeddings, four agent roles and six translation languages. Both CVs support the principal project identities, not every count or implementation guarantee. The [outreach README](https://github.com/gautax/ai-job-outreach-platform) supports 12 workflows, five views and human approval, but explicitly calls it a portfolio-grade prototype. Keep prototype/research/exploration labels; avoid implied production reliability, users, revenue, clinical effectiveness or autonomous prescribing. Healthcare project descriptions already use cautious wording; retain it and make evaluation limits clear.

11. **Medium - Maintenance depends on synchronized duplicate content and selectors.** The initial outreach panel, picker/tabs, counts and links are hand-maintained in HTML and repeated in the JavaScript data/render paths. One selector/API exception can interrupt the single initialization sequence; there are no automated regression checks or host configuration in this snapshot. Use one small structured content source with static output, isolated enhancement initialization and focused tests. No framework migration is inherently necessary.

12. **Low - Readability, motion control and asset metadata need polish.** Supporting text reaches 8-11px; preview expansion is 30px and mobile icon buttons 36px (`styles.css:135,144,167,313,378`). These are usability concerns, not an automatic 44px AA violation. The n8n image is too dense at card size, though expansion/source access is provided. Canvas animation runs while visible with reduced-motion/background/offscreen safeguards but no page-level pause; review against [W3C Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). The ATS PDF retains an unrelated Canva template title, and the visual PDF title is only a filename. Correct metadata in a separately authorized CV update.

## CV Verification

Sources: `assets/YahyaMenkari-CV-2026-ATS.pdf` and `assets/YahyaMenkari-CV-2026.pdf`, page 1 of each. These establish what the supplied CVs say, not third-party verification.

| Subject | Source-derived fact and publication boundary |
| --- | --- |
| Identity | Yahya Menkari; AI & Machine Learning Engineer. Both CVs use RAG, agentic/workflow automation and time-series forecasting as focus areas. No seniority or years-of-experience total established. |
| Sofia internship | Machine Learning Research Intern, Technical University of Sofia, Bulgaria, Feb-Jun 2026. Both report five years of data, 43,000+ hourly observations, 43 engineered features, XGBoost/GRU/CNN-LSTM/CNN-GRU/TCN comparison and the metrics in finding 4. Site dates/title match. |
| Archipel internship | AI Research Intern, Archipel Cognitive, Morocco, Jul-Sep 2024. RAG for social-media retrieval, multi-stage X/Twitter extraction, investigation of CDC streaming retrieval/incremental vector updates and Agentic RAG. Site matches; research is not evidence of a production CDC deployment. |
| Education | UIR, Morocco: M.Eng. Computer Science, Big Data & Artificial Intelligence, 2021-2026, distinction rendered here as "Mention Tres Bien". Sofia exchange: IT for Business Management, 2025-2026. Site matches but omits the distinction. Do not turn the exchange into a second completed degree. |
| Main projects | Outreach automation with n8n/Python/Streamlit/Docker/GCP; graph-based symptom checker with Neo4j/Qdrant/RAG/PubMed; medical assistant with CrewAI/Gemini/Streamlit. Both CVs support these. Weather is described under experience. |
| Other site work | Prescription Reader and Agentic RAG are not separate selected projects in the two served CVs. Prescription Reader appears in original V0; Agentic RAG is mentioned in internship research. Public repositories exist; keep project evidence separate from employment claims. |
| Languages | Arabic native, French bilingual, English B2+. Site matches both; no English fluency upgrade or certificate inferred. |
| Credentials | Visual CV only: Microsoft Azure AI Essentials Professional Certificate (Microsoft & LinkedIn Learning); Databricks Fundamentals Accreditation, 2026. No verification links supplied; these are not evidence of a Microsoft role-based AI Engineer certification. |
| Skill coverage | ATS additionally lists Azure and SAP Analytics Cloud; visual CV is shorter. Their omission from the site is not a factual error. Skills appearing only on the site require project-specific evidence, not automatic deletion. |

Original provenance: the served ATS file is SHA-256-identical to `CV-2025/YahyaMenkari-CV-2026-V1[MA].pdf`; the served visual file matches `CV-2025/YahyaMenkari-CV-2026.pdf`. The supplied V2[MA] is **not** the served ATS version: it updates positioning, adds Databricks/foundational Azure AI exposure and German A1 in progress. Treat adoption as an owner decision. V0 contains an older email and different internship wording; do not restore it as canonical contact/history.

## Contacts And CV URLs

| Destination | Baseline verification |
| --- | --- |
| Email | `mailto:yahya.menkari.ai@gmail.com`, visible address and both served CVs agree. Mailbox deliverability not tested; no message sent. |
| GitHub | [gautax](https://github.com/gautax); all six linked repository pages were accessible. Existence does not validate every implementation claim. |
| LinkedIn | [yahya-menkari](https://www.linkedin.com/in/yahya-menkari); site/CV paths agree. Automated access blocked (HEAD returned 405/999 across attempts); not classified as broken or ownership-verified. |
| Medium | [Profile](https://medium.com/@yahya.menkari) and the linked forecasting article were accessible and identify MENKARI Yahya. |
| Upwork | [Existing profile URL](https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share) is consistent across site links but absent from the CVs. Automated access returned 403; account ownership/content needs manual confirmation. |
| Demo | [Existing YouTube URL](https://youtu.be/knn3NYxtOrQ) returned HTTP 200 after redirect. Playback/content not verified. |
| Portfolio | Both PDFs link to [existing GitHub Pages site](https://gautax.github.io/yahya-portfolio/), which returned HTTP 200. ATS annotations use HTTP for profile/portfolio links; prefer HTTPS in a future CV export. |
| ATS PDF | `assets/YahyaMenkari-CV-2026-ATS.pdf` exists; [deployed URL](https://gautax.github.io/yahya-portfolio/assets/YahyaMenkari-CV-2026-ATS.pdf) returned HTTP 200, `application/pdf`. |
| Visual PDF | `assets/YahyaMenkari-CV-2026.pdf` exists; [deployed URL](https://gautax.github.io/yahya-portfolio/assets/YahyaMenkari-CV-2026.pdf) returned HTTP 200, `application/pdf`. |

Checks are point-in-time. HEAD responses do not prove deployed/local byte identity or human access. Both CV formats open in a new tab; there is no `download` attribute. Phone/email text has no corresponding PDF URI annotation. This is an interaction/export detail, not a broken site CV link.

## Technical Baseline

- **Architecture:** dependency-free static page, one deferred script (30,101 bytes), one stylesheet (30,251 bytes), inline theme bootstrap and external Google Fonts. No application backend, contact form, analytics or obvious client secret in the supplied source. Hosting headers, compression, caching and CSP are not established by local files.
- **Semantics/accessibility:** one H1; header/nav/main/footer landmarks, skip link, image alt text/dimensions, native buttons/details/select/dialog, tab keyboard handlers, pressed/selected states and live project status already exist. Most dynamic text uses `textContent`; template HTML uses local constants, not current user input. Preserve these strengths. Mobile retains a labelled tabpanel while hiding tabs; verify its screen-reader experience before choosing final semantics.
- **Responsive:** breakpoints at 560/800/1100/1600px; minmax tracks and wrapping exist. Supplied 1440px and 390px screenshots show no obvious page-wide clipping in their default state. No claim of passing 320px, tablet boundaries, 200/400% zoom, font failure, dark theme, every project or open menu/dialog states.
- **Checks passed:** `node --check script.js`; no duplicate HTML IDs, missing fragment targets, missing local HTML file references or images without alt. Six project data entries have matching stack/stage counts and in-range flow indices. Filter totals: all 6, automation 2, ML 1, GenAI 4, cloud 2.
- **Evidence fidelity:** the 24 hard-coded forecast values in `script.js:180` match the [repository sample CSV](https://raw.githubusercontent.com/gautax/Weather-Forcasting-Using-ML/main/models/sample_output.csv). This is a fixed sample, not live inference or evidence of accuracy. Architecture diagrams are explicitly labelled rather than represented as app screenshots.

| Asset | Metadata |
| --- | --- |
| `profile-pic.png` | 2,458,902 bytes; RGB PNG; 1254 x 1254; no embedded descriptive metadata. Clearly illustrated and correctly labelled as such in alt text. |
| `outreach-company-qualification.png` | 102,821 bytes; RGBA PNG; 1309 x 466; sRGB/gamma/DPI metadata; actual n8n workflow view. |
| ATS PDF | 112,760 bytes; 1 A4 page; Canva; tagged PDF 1.4; created/modified 2026-09-21; unencrypted, no PDF JavaScript, not linearized. Tag presence does not prove accessible reading order. |
| Visual PDF | 138,451 bytes; 1 Letter page; Canva; tagged PDF 1.4; created/modified 2026-09-15; unencrypted, no PDF JavaScript, not linearized. |

## Redesign Preservation Checklist

- [ ] Preserve name, role, employer/institution names, date ranges, education/exchange distinction and language levels above; confirm rather than invent location, availability, work authorization or seniority.
- [ ] Keep both existing CV paths operational; change content/region only with owner approval. Preserve the original files and resolve the two-number policy explicitly.
- [ ] Retain the email, existing profile identifiers, six repository URLs, article and demo URLs; manually confirm restricted profiles before relabelling them.
- [ ] Retain `#home`, `#projects`, `#expertise`, `#about`, `#contact`, and `#main` compatibility or provide equivalents; add stable individual-project targets.
- [ ] Preserve all six projects, source/prototype/sample labels, technology explanations and human-approval boundaries. Preserve metrics as qualified claims pending finding 4, not as newly certified outcomes.
- [ ] Preserve both original PNGs and their provenance; use optimized derivatives only in separately authorized work. Keep the portrait's illustration disclosure and readable source/expanded project evidence.
- [ ] Preserve keyboard access, focus visibility, skip navigation, native resume/skill disclosures, accessible control names, live selection feedback, modal Escape/return behavior, theme persistence and reduced-motion/offscreen safeguards.
- [ ] Recheck no-JS/script-failure content, local/deployed links, mobile/desktop, breakpoint boundaries, 320px/zoom, dark/light, all projects/filters, native select, preview dialog, print and CV reading order before release.

## Full Custom Redesign Direction

1. Put recruiter essentials first: literal identity/role, compact specialization, visible resume/email actions, then two or three evidence-rich project summaries. Expose the remaining work without requiring a selector. Separate research/education from personal prototypes and freelance availability.
2. Use a simple static or statically generated content model. Give each project a problem, personal contribution, architecture, outcome, limitations and linked evidence. Keep optional diagrams/stack exploration, but do not make interaction the only route to information.
3. Build the visual system around readable typography, inspectable project imagery, restrained motion and theme-aware focus tokens. Prioritize image delivery, static content and accessibility before new animation or framework complexity; add small automated link/data/keyboard regression checks and a documented publishing process.

Only `docs/AUDIT.md` was created by this audit. All seven original files matched their starting SHA-256 hashes at handoff. Concurrent additions (including `DESIGN.md`, `PROGRESS.md`, `js/projects.js`, image derivatives and fonts) appeared after baseline capture; they were left untouched and are outside this report. Findings describe the captured baseline, not that in-progress redesign.
