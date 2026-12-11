# Technical Recruiter and Content Review

Reviewed: 2026-12-11, in-progress local source. Primary scope: `index.html`, `js/projects.js`, `js/case-notes.js`; inspected `script.js` and relevant CSS only to establish what content is exposed. Compared both CV PDFs by text extraction and the accepted [six-repository facts audit][facts]. No app/CV edits, rendering audit, fresh repository audit, push, or deployment. Line references describe this snapshot and can move during the redesign.

Labels: **Implementation flag** = a concrete source/content behavior. **Evidence limit** = the available material does not establish a claim, not proof the experience is false. **Recruiter UX** = an editorial judgment about evaluation effort. P1 = resolve before publication; P2 = high-value refinement.

## Ranked Findings

1. **P1 / Implementation flag: contradictory weather-evaluation copy.** [case-notes.js:10][weather-note] says "Model metrics are reported in the repository." [projects.js:47][weather-metrics] correctly says reproducible held-out/per-horizon evaluation is not published with the final artifacts. Remove the former assertion. Suggested boundary: "Repository sample predictions; the final app's held-out evaluation is not published." Retain author-reported experiments separately from reproducible final-app results.

2. **P1 / Implementation flag: critical scope limits disappear from the normal scan.** The medical disclaimers live in collapsed engineering notes; project selection explicitly closes them ([script.js:154][notes-render]). CSS hides the fallback directory when enhancement succeeds ([styles.css:29][directory-css]), including its clearer non-clinical descriptions. `projects[*].proof` is not rendered by `selectProject`, so its RAG "not a deployed service" text is not a visible safeguard. Keep one short scope line next to each relevant description: "Educational prototype; not clinically validated," "Appointment drafts, not bookings," or "Notebook study; no recorded benchmark." This does not require opening every note by default.

3. **P1 / CV consistency: downloads still contradict the corrected site.** Both linked CVs say 43 predictive features and MAE 2.34 / RMSE 3.05 / R-squared 0.91 on unseen data. The site now correctly distinguishes 42 published model inputs and unverified final-app metrics. Both PDFs also describe observations collected "over five years," while the source audit only establishes the reported 2015-2020 range. These may describe earlier experiments, but that connection is not documented. Flag for owner reconciliation; do not silently change either PDF or reintroduce those numbers into the site. [ATS CV][ats], [visual CV][visual], [project facts][facts]

4. **P2 / Professional positioning: headline and hiring target disagree.** Page title, metadata, JSON-LD, hero, and About use "AI & Big Data Engineer"; both CVs use "AI & Machine Learning Engineer," and the page advertises AI/ML opportunities ([index.html:6][page-title], [hero][hero]). The six projects show applied AI/retrieval/automation and forecasting, not demonstrated distributed big-data infrastructure. Prefer the CV-aligned role headline, with Big Data & AI as the educational specialization. This is a positioning recommendation, not a finding that the current title is fraudulent. Do not introduce Spark/Kafka/production-scale experience to justify it.

5. **P2 / Evidence limit: team credit is present, individual contribution is still unknown.** "Team-built prototype" is good, but the symptom-checker stack describes the entire system without stating what Yahya personally implemented ([projects.js:53][symptom]). The source README credits four contributors. A recruiter cannot attribute the graph, embeddings, API, or integration work to this candidate. Keep team attribution; add a personal-contribution sentence only when the owner can substantiate it. Until then, describe the project architecture without implying sole implementation. Apply the same role/context discipline to the other cases without inventing team sizes or completion dates.

6. **P2 / Skills and claim boundaries: some labels overrun their attached evidence.** [Applied AI capabilities][ai-skills] still list `Text-to-Cypher` and FAISS, although the linked symptom project uses templated Cypher and the six-source audit does not establish FAISS use. [Forecasting capabilities][ml-skills] say "benchmark statistical" and list ARIMA/SARIMA, without supporting material in the inspected repositories or either extracted CV. Do not declare those skills false: either attach the relevant study, classify as coursework/familiarity if owner-confirmed, or omit from the evidence-backed group. Prefer "Cypher / graph querying" for the demonstrated implementation. Likewise, "prevent duplicates" ([projects.js:21][outreach]) is stronger than the verified normalized-key checks; "deduplicate records and check prior campaign state" avoids an exactly-once guarantee.

7. **P2 / Recruiter UX: evaluative information is several interactions deep.** The hero explains an architecture before identifying the candidate's research/education background. The default project exposes eight tool choices; the personal decision/trade-off is below them in a closed note. Capability groups also start closed. Surface one compact CV-backed context sentence near the hero and one project-specific decision near the project summary. For outreach, the Sheets quota/bulk-read redesign is a more concrete engineering signal than repeating "coordinate discovery and drafting." Keep counts as scope, not impact. No invented hours saved, conversion uplift, clinical outcomes, or accuracy badges.

## CV Background Check

The two PDFs agree with the site's chronology and institution names ([About section][about]); no date/institution correction is established by this comparison. Agreement between self-authored documents is not independent verification of employment or graduation.

| Field | Finding and Action |
| --- | --- |
| Sofia research | Both CVs and site: Machine Learning Research Intern, Technical University of Sofia, Feb-Jun 2026. Keep; do not infer the full internship from repository commit dates. |
| Archipel research | Both CVs and site: AI Research Intern, Archipel Cognitive, Jul-Sep 2024. Keep "researched/investigated" scope for CDC and incremental updates. Do not present the RAG router notebook as proof of the separate X/Twitter or CDC implementation. |
| Education | Both CVs and site: UIR, M.Eng. Computer Science / Big Data & AI, 2021-2026; Sofia exchange, IT for Business Management, 2025-2026. Both CVs include a degree distinction, omitted on site. Worth adding after owner confirmation; do not invent an equivalency or change the awarded degree title. |
| Credentials | Visual CV lists Databricks Fundamentals Accreditation (2026) and Microsoft Azure AI Essentials Professional Certificate (Microsoft & LinkedIn Learning); absent from site and extracted ATS CV. Optional short credential line after confirming details/links. Do not upgrade these to Databricks engineer certification or Azure AI Engineer Associate. |
| Additional skills | ATS CV lists Azure and SAP Analytics Cloud, absent from site. These are CV-reported familiarity, not project-proven expertise. Add only if relevant to the selected role and accurately qualified; filling every omission would weaken the current focus. |
| Contact inconsistency | ATS CV lists a +212 phone number; visual CV lists a +359 number. Ownership/current preference is unknown. Keep email and existing downloads; do not choose or publish a preferred phone number without confirmation. |
| Language levels | Arabic Native, French Bilingual, English B2+ agree across both CVs and site. Retain as self-reported; do not promote B2+ to fluent or a certified test score. |

## Six-Project Claim Check

| Project | Keep | Remaining Boundary / Improvement |
| --- | --- | --- |
| Outreach | Personal prototype; 12 workflow exports; five views; approval checks; YouTube. | Twelve includes a test workflow, not twelve production automations. Original GCP deployment is author-documented; no new uptime, reliability, or outreach-success claim. Use one source-backed quota/deduplication decision to show engineering judgment. |
| Weather | 42 inputs; 24 predictions; exact repository sample; article; separation of application and research. | Fix metric contradiction. `Train & compare` is the research stage, not an implemented upload-app training function ([projects.js:32][weather-flow]); distinguish the two contexts. 43,000+ observations remain author-reported, not a counted public training dataset. |
| Symptom checker | Team/prototype category; templated Cypher correction; 768D cosine-vector configuration. | Call the three items retrieval integrations, not independently validated sources or clinical evidence. Do not imply all graph facts survive the response formatter: the source audit found field-mapping gaps. Bound [Gemini stack copy][symptom] to intended retrieved-context synthesis, not guaranteed faithful/complete grounding. |
| Medical agents | Four roles across two sequential crews; Streamlit; DOCX; recovered Vimeo link; appointment-email drafting. | Lead with non-clinical prototype status. "Treatment planning" can become "treatment-plan drafting" to describe generated text, not a validated care function. No verified referrals, bookings, emails sent, or response-time outcome. |
| Prescription | OCR -> Firestore token lookup -> translated catalog fields; six language options; deployment instructions. | Keep exact token matching visible; no fuzzy matching or inferred prescribed dose. Docker/Cloud Run wording currently says documented deployment, not a verified live service. Avoid suggesting Cloud Storage triggers OCR; source processes local image bytes after uploading. |
| RAG | Specific LlamaIndex summary/vector routing description; two tools; one paper; no saved answers or benchmark claims. | Strong correction. Keep labeled as notebook exploration rather than proof of multiple implemented autonomous agents. "Whole systems" is a general theme, not an accurate maturity label for every one of the six items. |

## High-Impact Handoff

1. Resolve the stale metric sentence and make medical/notebook scope visible without opening notes.
2. Align the target role across hero, metadata, structured data, About, and the CV title; bring research/education context forward in one factual sentence.
3. Preserve the current six repository links, weather article/sample, YouTube, Vimeo, email, both resumes, and the exact Upwork destination including `?mp_source=share`. No link deletion is needed to tighten the copy.
4. Prefer one substantiated decision and a clear ownership/context label per case over more technology chips. Hold CV/credential/phone reconciliation for owner confirmation; do not guess while unavailable.

Preserve the improvements already made: explicit prototype/team labels, the 42-input distinction, sample-not-live forecast framing, the two-crew explanation, RAG-specific architecture, and both recordings. These make the work easier to defend in an interview. Remaining unknowns should be qualified, not replaced with fabricated proof.

[facts]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/docs/PROJECT-FACTS.md
[ats]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/assets/YahyaMenkari-CV-2026-ATS.pdf
[visual]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/assets/YahyaMenkari-CV-2026.pdf
[weather-note]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/js/case-notes.js:10
[weather-metrics]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/js/projects.js:47
[notes-render]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/script.js:154
[directory-css]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/styles.css:29
[page-title]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:6
[hero]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:53
[about]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:98
[ai-skills]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:93
[ml-skills]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/index.html:94
[outreach]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/js/projects.js:21
[symptom]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/js/projects.js:53
[weather-flow]: E:/TELECHARGEMENT/INFO/4A-BIGDATA_AI/S9/Exchange/CV-2025/PortFolio/yahya-portfolio-main/js/projects.js:32
