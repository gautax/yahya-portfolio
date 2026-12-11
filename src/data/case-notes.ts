import type { ProjectId, SignalId, SignalStudy, TextPair } from './types.ts';

export const projectDecisions = {
  outreach: 'Batch reads and normalized state keys help manage API quotas. Approval stays separate from drafting.',
  weather: 'Separate raw and engineered input modes, then align both to one published 42-feature schema.',
  symptom: 'Combine graph relationships, biomedical vector retrieval and literature rather than rely on model memory alone.',
  agents: 'Use two sequential crews, with a user-controlled transition between assessment and administrative tasks.',
  prescription: 'Separate OCR, catalog lookup and translation; keep exact token-matching limitations explicit.',
  rag: 'Route broad summaries and precise passage questions to different document indexes.',
} as const satisfies Record<ProjectId, string>;

export const caseNotes = {
  outreach: [
    ['The problem', 'Company research, contact discovery and email drafting live across disconnected tools. A fully automatic send path would remove the most important review boundary.'],
    ['The decision', 'Separate discovery and drafting from sending. Keep normalized records in Sheets, expose editable drafts in Streamlit, and recheck approval and recipient evidence before Gmail is called.'],
    ['Scope & trade-off', 'A personal engineering project, not a claim of conversion results. Sheets makes state inspectable, with API quotas and consistency to manage. Counts describe repository workflows and views.'],
  ],
  weather: [
    ['The problem', 'Raw weather-station observations need cleaning and temporal context before they can support a useful 24-hour temperature forecast.'],
    ['The decision', 'Engineer lag, rolling and cyclical features, then compare boosted trees with temporal neural networks instead of assuming a more complex model will perform better.'],
    ['Evidence & scope', 'The chart is the first predicted row in the repository sample_output.csv, not live weather or a measured-versus-predicted comparison. Reproducible held-out evaluation is not published with the final app.'],
  ],
  symptom: [
    ['The problem', 'A language model alone cannot supply a trustworthy relationship between symptoms, structured medical knowledge and relevant published literature.'],
    ['The decision', 'Combine Neo4j relationships with SapBERT embeddings in Qdrant and PubMed retrieval, then provide the retrieved context to Gemini. Flask exposes the interaction.'],
    ['Scope & limitations', 'An educational medical-information prototype. Retrieval and generation are not clinical validation, and generated Cypher needs stronger validation before real-world use. Not medical advice.'],
  ],
  agents: [
    ['The problem', 'Patient-context intake, assessment support, referral research and report preparation require different outputs but share the same information.'],
    ['The decision', 'Separate two sequential crews: diagnosis and treatment first; referral and appointment drafting after a user-controlled transition. Keep the interface in Streamlit and export DOCX reports with a disclaimer.'],
    ['Scope & limitations', 'A multi-agent prototype, not a clinical service. Specialist search and appointment text are assistance and drafts, not verified referrals or booked appointments.'],
  ],
  prescription: [
    ['The problem', 'A prescription image is not directly searchable, and medication information may need to be understood in another language.'],
    ['The decision', 'Separate image storage, OCR, medication lookup and translation into cloud services, with a Streamlit interface and a containerized application.'],
    ['Scope & limitations', 'A cloud application prototype. OCR and token matching can be wrong; translation is not medical verification. No claim of validated prescription interpretation or production deployment.'],
  ],
  rag: [
    ['The question', 'How can an application use retrieval and tools to ground model responses in external knowledge instead of relying only on model memory?'],
    ['The approach', 'Use LlamaIndex to index one research paper for both whole-document summaries and vector passage retrieval. An LLM selector routes a question to one of the two query tools.'],
    ['Scope & limitations', 'Exploratory notebook work. No throughput, accuracy, production-readiness or benchmark claims are made. The repository is the evidence.'],
  ],
} as const satisfies Record<ProjectId, readonly TextPair[]>;

export const signalStudies = {
  outreach: { name: 'Job outreach', nodes: [['Company evidence', 'Websites + contact research', 'Company and contact research supplies the evidence for qualification, rather than invented personalization.'], ['Human-guided AI', 'Qualify, research, draft', 'Model-assisted research and drafting, with separate checks before an email can be sent.'], ['Reviewed outreach', 'Explicit approval before send', 'The send workflow rechecks approval, recipient evidence and prior send state before using Gmail.']] },
  weather: { name: 'Weather forecasting', nodes: [['Station observations', 'Hourly weather-station data', 'The research reports 43,000+ weather-station observations. The published application prepares uploaded files for inference.'], ['Temporal features', '42 published model inputs', 'Lag, rolling and cyclical features provide temporal context. The final application uses a multi-output XGBoost model.'], ['24-hour forecast', 'Multi-output prediction', 'The forecasting application returns the next 24 hourly temperature predictions. Explore the real sample below.']] },
  symptom: { name: 'Symptom checker', nodes: [['A symptom question', 'Natural-language input', 'A user question is processed into symptoms and retrieval queries. This is a medical-information prototype, not clinical advice.'], ['Connected evidence', 'Graph + vectors + literature', 'Neo4j relationships, Qdrant semantic matches and PubMed literature supply different kinds of context.'], ['Contextual response', 'Gemini + retrieved sources', 'Retrieved context informs the generated response. It does not establish a validated diagnosis or clinical reliability.']] },
} as const satisfies Record<SignalId, SignalStudy>;
