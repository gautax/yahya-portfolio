import type { Project, ProjectId } from './types.ts';

export const projects = {
  outreach: {
    title: "AI Job Discovery & Outreach Platform",
    category: "Intelligent automation / Personal prototype",
    categories: ["automation", "genai", "cloud"],
    description: "A coordinated system for company discovery, contact research and evidence-grounded outreach, with a human in control of every send.",
    flow: ["Discover", "Qualify", "Research", "Review & send"],
    stages: [[0, 1, 2, 3], [0], [1, 2], [3], [1, 3], [3], [0, 1, 2, 3], [2]],
    proof: "12 n8n workflow exports / 5 dashboard views",
    evidence: [["12", "workflow exports"], ["5", "dashboard views"]],
    preview: { kind: "image", label: "Repository screenshot", caption: "Company qualification / n8n workflow", source: "assets/outreach-company-qualification.png" },
    links: [
      ["Explore GitHub", "https://github.com/gautax/ai-job-outreach-platform", "github"],
      ["Watch demo", "https://youtu.be/knn3NYxtOrQ", "video"]
    ],
    stack: [
      ["n8n", "Twelve workflows coordinate discovery, qualification, contact research and outreach. Conditional routing and validated state changes keep drafting separate from approval to send."],
      ["FastAPI", "A dedicated Scrapling service exposes discovery and article-detail endpoints, with bounded pagination, URL validation and structured results for n8n."],
      ["Vertex AI", "Model nodes analyze company fit, extract contact evidence and generate outreach drafts. Structured outputs and validation constrain unsupported claims."],
      ["Streamlit", "Five dashboard views support opportunity review, manual contacts, editable drafts, follow-ups and replies through authenticated webhooks."],
      ["Google Sheets", "Four datasets store companies, qualifications, opportunities and contact candidates. Bulk reads reduce API calls; normalized keys support historical and same-run deduplication checks."],
      ["Gmail API", "The sender rechecks approval, recipient confidence and previous send state. Reply monitoring uses thread IDs and timestamps to update campaign state."],
      ["Docker / GCP", "The original deployment isolated n8n, Streamlit and FastAPI on a Google Cloud VM, with Docker networking and private administration through Tailscale."],
      ["Brave / Hunter", "Brave Search supplies contact and company evidence. Hunter finds or verifies email addresses before candidates are scored and reviewed."]
    ]
  },
  weather: {
    title: "24-Hour Weather Forecasting",
    category: "Machine learning / Time-series research",
    categories: ["ml"],
    description: "A forecasting application that turns station observations into 24 hourly temperature predictions, connecting temporal feature engineering with multi-output XGBoost inference.",
    flow: ["Clean data", "Engineer features", "Train & compare", "Forecast 24h"],
    stages: [[0, 1], [2, 3], [2, 3], [2, 3], [2, 3], [2], [3]],
    evidence: [["42", "model input features"], ["24h", "forecast horizon"]],
    preview: { kind: "forecast", label: "Repository forecast sample", caption: "Predicted temperature / next 24 hours", source: "https://github.com/gautax/Weather-Forcasting-Using-ML/blob/main/models/sample_output.csv" },
    proof: "Repository sample / 24 predicted temperatures",
    links: [
      ["Explore GitHub", "https://github.com/gautax/Weather-Forcasting-Using-ML", "github"],
      ["Read article", "https://medium.com/@yahya.menkari/from-raw-weather-station-data-to-24-hour-forecasts-building-an-end-to-end-ai-forecasting-system-c73472605fa1", "article"]
    ],
    stack: [
      ["Python", "Research reports 43,000+ station observations. The published application's schema contains 42 model inputs, including cyclical encodings, lags and rolling statistics."],
      ["XGBoost", "Benchmarked gradient-boosted trees on engineered weather features against neural forecasting models, then optimized the selected model."],
      ["GRU", "Used recurrent models to learn temporal dependencies in weather sequences for 24-hour-ahead temperature prediction."],
      ["CNN-LSTM / GRU", "Compared hybrid convolutional-recurrent models that combine local sequence patterns with longer temporal dependencies."],
      ["TCN", "Benchmarked temporal convolutional networks as an alternative to recurrent architectures for sequence forecasting."],
      ["MAE / RMSE", "Used error metrics to compare forecasting approaches in the research. Reproducible held-out and per-horizon evaluation is not published with the final application's artifacts, so no final-app accuracy score is claimed here."],
      ["Flask", "Served the final forecasting application: upload raw or engineered station data, preprocess it, run multi-output XGBoost inference and return a 24-hour forecast for the dashboard."]
    ]
  },
  symptom: {
    title: "AI-Powered Symptom Checker",
    category: "Healthcare AI / Team-built prototype",
    categories: ["genai"],
    description: "A team-built medical-information prototype connecting symptom relationships, biomedical semantic search and PubMed literature to a generated response. Not clinically validated.",
    flow: ["Extract symptoms", "Graph + vectors", "Retrieve evidence", "Generate reply"],
    stages: [[1], [1, 2], [0, 1], [2], [3], [0, 3]],
    proof: "Graph + vector + literature retrieval",
    evidence: [["3", "retrieval sources"], ["768D", "biomedical embeddings"]],
    preview: { kind: "retrieval", label: "System architecture", caption: "Graph, vectors and literature / one response", source: "https://github.com/gautax/AI-Powered-Symptom-Checker" },
    links: [["Explore GitHub", "https://github.com/gautax/AI-Powered-Symptom-Checker", "github"]],
    stack: [
      ["Neo4j", "Queries symptom and disease relationships through templated Cypher, returning structured candidates for the response pipeline. This repository does not establish fine-tuned Cypher-model inference."],
      ["Qdrant", "Created a cosine-similarity collection, stored article payloads and searched for the top biomedical text matches."],
      ["SapBERT", "Generated 768-dimensional embeddings with SapBERT-from-PubMedBERT to represent user symptoms and medical article abstracts."],
      ["PubMed", "Used Entrez search and batch article retrieval, normalized titles and abstracts, and indexed retrieved evidence in Qdrant."],
      ["Gemini", "Combined retrieved graph results, vector matches and PubMed articles into a conversational response based on the supplied context."],
      ["Flask", "Exposed a POST chat route with message validation, JSON responses and error handling; the same processing pipeline also supports a CLI."]
    ]
  },
  agents: {
    title: "Medical AI Assistant with Agents",
    category: "Healthcare AI / Multi-agent workflows",
    categories: ["genai", "automation"],
    description: "A non-clinical prototype coordinating assessment support, treatment-plan drafting, specialist research and appointment email drafts. No appointments are booked or emails sent.",
    flow: ["Patient intake", "Agent tasks", "Referral search", "Report & draft"],
    stages: [[1, 2], [1], [0, 3], [2], [3]],
    proof: "4 specialist agent roles",
    evidence: [["4", "specialist agent roles"], ["DOCX", "downloadable reports"]],
    preview: { kind: "agents", label: "Agent architecture", caption: "Patient context / specialist tasks", source: "https://github.com/gautax/medical-ai-app-with-agents" },
    links: [["Explore GitHub", "https://github.com/gautax/medical-ai-app-with-agents", "github"], ["Watch demo", "https://vimeo.com/1091245465?share=copy#t=0", "video"]],
    stack: [
      ["CrewAI", "Defined four roles across two sequential crews: diagnosis and treatment, then referral and appointment drafting. Streamlit session state passes context between the user-controlled stages."],
      ["Gemini", "Provided the language-model layer for context-aware agent tasks, with role definitions and expected outputs in the prompts."],
      ["Streamlit", "Built patient forms, result panels, sidebar navigation and session state so users can move from an assessment to specialist referral."],
      ["Serper", "Connected a search tool to support information retrieval and location-based specialist research within the agent workflows."],
      ["python-docx", "Generated downloadable Word reports containing patient context, assessment, treatment output and a medical disclaimer."]
    ]
  },
  prescription: {
    title: "Prescription Reader AI",
    category: "Cloud AI / OCR application",
    categories: ["cloud"],
    description: "A cloud-OCR prototype matching extracted prescription tokens to a Firestore medication catalog, then translating stored details. Not a validated prescription interpretation system.",
    flow: ["Upload image", "Extract text", "Match medication", "Translate results"],
    stages: [[1], [2], [0], [3], [0, 3], [0, 1, 2, 3]],
    proof: "OCR to multilingual medication details",
    evidence: [["OCR", "prescription text"], ["6", "translation languages"]],
    preview: { kind: "document", label: "Processing architecture", caption: "Image input / translated medication details", source: "https://github.com/gautax/cloud-deployment-app" },
    links: [["Explore GitHub", "https://github.com/gautax/cloud-deployment-app", "github"]],
    stack: [
      ["Cloud Vision", "Submitted uploaded prescription images to Google's OCR service and passed extracted text into the medication-matching workflow."],
      ["Firestore", "Loaded medication names, matched extracted tokens and retrieved dosage, conditions and side effects from cloud records."],
      ["Cloud Storage", "Uploaded prescription images with unique object names before processing the image through the cloud workflow."],
      ["Translate API", "Translated medication details into a selected language, including French, Arabic, Spanish, German, Chinese or Hindi."],
      ["Streamlit", "Provided file upload, image preview, language selection, processing progress and result display with error states."],
      ["Docker / Cloud Run", "Packaged the Python application in a container and documented image builds and deployment to Google Cloud Run."]
    ]
  },
  rag: {
    title: "Agentic RAG Exploration",
    category: "Generative AI / Notebook exploration",
    categories: ["genai"],
    description: "A LlamaIndex notebook exploring how a router chooses between whole-document summaries and vector passage retrieval for one research paper. An exploratory study, not a deployed service.",
    flow: ["Load paper", "Build two indexes", "Route question", "Query selected tool"],
    stages: [[0, 1, 2, 3], [2, 3], [1, 3], [0, 1, 2, 3]],
    proof: "Exploratory notebook / not a deployed service",
    evidence: [["2", "retrieval tools"], ["1", "included research paper"]],
    preview: { kind: "concept", label: "Retrieval concept", caption: "Knowledge-enhanced generation / exploration", source: "https://github.com/gautax/Agentic_RAG" },
    links: [["Explore GitHub", "https://github.com/gautax/Agentic_RAG", "github"]],
    stack: [
      ["LlamaIndex", "Chunks the included MetaGPT paper and builds SummaryIndex and VectorStoreIndex paths. RouterQueryEngine coordinates the two query tools."],
      ["LLM routing", "LLMSingleSelector chooses a described QueryEngineTool for the question. A broad summary and a specific passage lookup are different retrieval needs; no saved routing benchmark is claimed."],
      ["Vector retrieval", "A vector index supports passage-level questions, while the summary index uses tree_summarize for whole-document queries. The notebook configures OpenAI models, not a locally trained retrieval model."],
      ["Jupyter", "The saved notebook contains exploratory questions but no recorded answer outputs or routing traces. It is a source-derived study, not evidence of a running production service."]
    ]
  }
} as const satisfies Record<ProjectId, Project>;

// Source: Weather-Forcasting-Using-ML/models/sample_output.csv, first forecast row.
export const sampleForecast = [25.155895, 24.129873, 23.669823, 22.943052, 20.781652, 18.901459, 16.976904, 16.131338, 16.236612, 15.2522955, 14.614417, 14.989515, 14.504942, 14.107281, 14.312616, 16.721613, 19.557991, 20.520939, 21.201319, 22.60783, 22.572548, 23.022682, 23.257122, 23.722075];
