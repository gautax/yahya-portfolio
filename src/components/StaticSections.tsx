import { useEffect, useRef, useState } from 'react';
import type { ProjectId } from '../data/types.ts';
import { assetUrl } from '../lib/urls.ts';
import { Icon } from './Icon.tsx';
import { Brand } from '../field/Header.tsx';
import { ProjectLink, type ProjectNavigate } from './ProjectLink.tsx';

interface ProjectNavigationProps {
  readonly onProjectNavigate: ProjectNavigate;
}

interface Capability {
  readonly number: string;
  readonly title: string;
  readonly subtitle: string;
  readonly sample: string;
  readonly description: string;
  readonly skills: readonly string[];
  readonly project: ProjectId;
  readonly projectLabel: string;
}

const capabilities: readonly Capability[] = [
  {
    number: '01',
    title: 'Applied AI & retrieval',
    subtitle: 'Make external knowledge useful to a model.',
    sample: 'RAG / Neo4j / Qdrant',
    description: 'Connect graph relationships, semantic search and source literature. Coordinate LLM tasks with explicit context and structured outputs.',
    skills: [
      'RAG', 'Agentic AI', 'Gemini', 'Vertex AI', 'CrewAI', 'Hugging Face',
      'LlamaIndex', 'Semantic Search', 'Knowledge Graphs', 'Cypher / graph querying',
      'Neo4j', 'Qdrant', 'FAISS',
    ],
    project: 'symptom',
    projectLabel: 'See it in a project',
  },
  {
    number: '02',
    title: 'Machine learning & forecasting',
    subtitle: 'Build, compare, evaluate. Then make it usable.',
    sample: 'XGBoost / GRU / TCN',
    description: 'Prepare time-series data, engineer temporal features and benchmark statistical, tree-based and neural approaches.',
    skills: [
      'Scikit-learn', 'XGBoost', 'ARIMA / SARIMA', 'LSTM / GRU',
      'CNN-LSTM / CNN-GRU', 'TCN', 'Feature Engineering', 'MAE / RMSE',
    ],
    project: 'weather',
    projectLabel: 'Explore the forecasting study',
  },
  {
    number: '03',
    title: 'Intelligent automation',
    subtitle: 'Connect services. Keep people in control.',
    sample: 'n8n / FastAPI / Streamlit',
    description: 'Build stateful workflows with authenticated webhooks, deduplication, review gates and practical interfaces around the automation.',
    skills: [
      'Python', 'n8n', 'Streamlit', 'FastAPI', 'Flask', 'REST APIs',
      'Authenticated Webhooks', 'Human-in-the-Loop', 'Idempotency', 'Deduplication',
      'State Management', 'Structured LLM Outputs', 'API Rate Limits', 'Web Scraping',
      'Gmail API', 'Google Sheets API', 'Brave Search API', 'Hunter API', 'OCR',
      'DOCX Reports',
    ],
    project: 'outreach',
    projectLabel: 'Inside the outreach platform',
  },
  {
    number: '04',
    title: 'Data & application engineering',
    subtitle: 'The foundations behind the intelligence.',
    sample: 'SQL / Docker / Google Cloud',
    description: 'Work with relational, document and cloud data, containerize applications, and connect services through maintainable interfaces.',
    skills: [
      'SQL / MySQL', 'MongoDB', 'Firestore', 'Google Cloud', 'Cloud Run',
      'Cloud Storage', 'Docker', 'Git', 'Power BI', 'Java', 'C',
      'HTML / CSS / JavaScript',
    ],
    project: 'prescription',
    projectLabel: 'Explore the cloud application',
  },
];

export function Capabilities({ onProjectNavigate }: ProjectNavigationProps) {
  return (
    <section id="expertise" className="expertise-section section">
      <div className="container">
        <div className="section-heading reveal">
          <div>
            <p className="eyebrow"><span>02 /</span> Capabilities</p>
            <h2>The connections<br /><span className="muted">are the craft.</span></h2>
          </div>
          <p>From raw data to a working application.<br className="desktop-break" /> Python at the core. Context in every choice.</p>
        </div>
        <div className="capability-list">
          {capabilities.map((capability) => (
            <details key={capability.number}>
              <summary>
                <span className="capability-number">{capability.number}</span>
                <span className="capability-title">{capability.title}<small>{capability.subtitle}</small></span>
                <span className="capability-sample">{capability.sample}</span>
                <span className="capability-plus" aria-hidden="true">+</span>
              </summary>
              <div className="capability-content">
                <p>{capability.description}</p>
                <div className="skill-list">
                  {capability.skills.map((skill) => <span key={skill}>{skill}</span>)}
                </div>
                <ProjectLink id={capability.project} onNavigate={onProjectNavigate} className="text-link">
                  {capability.projectLabel} <Icon name="arrow" />
                </ProjectLink>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About({ onProjectNavigate }: ProjectNavigationProps) {
  return (
    <section id="about" className="about-section section">
      <div className="container">
        <div className="section-heading reveal">
          <div>
            <p className="eyebrow"><span>03 /</span> The person behind the systems</p>
            <h2>A research mindset.<br /><span className="muted">A builder's approach.</span></h2>
          </div>
          <span className="about-coordinate">Morocco <span aria-hidden="true">&harr;</span> Bulgaria</span>
        </div>
        <div className="about-layout">
          <aside className="about-profile">
            <img className="about-portrait" src={assetUrl('portrait-640.webp')} alt="Illustrated portrait of Yahya Menkari" width="640" height="640" loading="lazy" decoding="async" />
            <div className="profile-caption"><strong>Yahya Menkari</strong><span>AI & Big Data Engineer</span></div>
            <p>My work sits between research and implementation: understanding the data, testing the approach, and building the application around it.</p>
            <div className="language-list">
              <span>Arabic<small>Native</small></span>
              <span>French<small>Bilingual</small></span>
              <span>English<small>B2+</small></span>
            </div>
          </aside>
          <div className="experience-list">
            <article>
              <div className="experience-meta"><span>Research / Bulgaria</span><span>Feb - Jun 2026</span></div>
              <h3>Machine Learning<br />Research Intern</h3>
              <p className="institution">Technical University of Sofia</p>
              <p>Built a 24-hour forecasting pipeline from 43,000+ hourly observations. Engineered temporal features and compared boosted trees with recurrent and convolutional neural models.</p>
              <ProjectLink id="weather" onNavigate={onProjectNavigate} className="text-link">
                Explore the research <Icon name="arrow" />
              </ProjectLink>
            </article>
            <article>
              <div className="experience-meta"><span>Research / Morocco</span><span>Jul - Sep 2024</span></div>
              <h3>AI Research Intern</h3>
              <p className="institution">Archipel Cognitive</p>
              <p>Researched RAG architectures for social-media retrieval, built an X/Twitter extraction workflow, and investigated CDC-based streaming retrieval and incremental vector updates.</p>
            </article>
            <article>
              <div className="experience-meta"><span>Education</span><span>2021 - 2026</span></div>
              <h3>M.Eng. Computer Science,<br />Big Data & AI</h3>
              <p className="institution">International University of Rabat, Morocco</p>
              <p>Exchange in IT for Business Management<br />Technical University of Sofia, 2025 - 2026.</p>
              <div className="about-resumes">
                <a className="text-link" href={assetUrl('YahyaMenkari-CV-2026-ATS.pdf')} target="_blank" rel="noreferrer">ATS resume <Icon name="download" /></a>
                <a className="text-link" href={assetUrl('YahyaMenkari-CV-2026.pdf')} target="_blank" rel="noreferrer">Visual resume <Icon name="download" /></a>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

const email = 'yahya.menkari.ai@gmail.com';
type CopyState = 'idle' | 'success' | 'error';

export function Contact() {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [status, setStatus] = useState('');
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyRequest = useRef(0);

  useEffect(() => () => {
    copyRequest.current += 1;
    if (copyTimer.current !== null) clearTimeout(copyTimer.current);
  }, []);

  async function copyEmail() {
    const request = ++copyRequest.current;
    if (copyTimer.current !== null) {
      clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
    setCopyState('idle');
    setStatus('');

    try {
      await navigator.clipboard.writeText(email);
      if (request !== copyRequest.current) return;
      setCopyState('success');
      setStatus('Email address copied to clipboard.');
    } catch {
      if (request !== copyRequest.current) return;
      setCopyState('error');
      setStatus('Clipboard unavailable. You can select the email address or open the email link.');
    }

    copyTimer.current = setTimeout(() => {
      setCopyState('idle');
      copyTimer.current = null;
    }, 2500);
  }

  const copyLabel = copyState === 'success'
    ? 'Email address copied'
    : copyState === 'error'
      ? 'Clipboard unavailable. Open the email link instead.'
      : 'Copy email address';
  const copyTitle = copyState === 'error' ? 'Clipboard unavailable' : copyLabel;

  return (
    <>
      <section id="contact" className="contact-section section">
        <div className="container">
          <div className="contact-top">
            <p className="eyebrow"><span>04 /</span> Let's connect</p>
            <span className="availability"><span className="status-dot"></span> Open to AI & ML opportunities</span>
          </div>
          <h2>Have a complex<br />problem <span>in mind?</span></h2>
          <div className="contact-bottom">
            <div className="email-group">
              <a className="contact-email" href={`mailto:${email}`}>{email} <Icon name="arrow" /></a>
              <button type="button" className="icon-button copy-email enhanced-only" aria-label={copyLabel} title={copyTitle} onClick={copyEmail}>
                <Icon name={copyState === 'success' ? 'check' : 'copy'} />
              </button>
            </div>
            <div className="contact-freelance">
              <span>For freelance collaborations</span>
              <a className="text-link" href="https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share" target="_blank" rel="noreferrer">Find me on Upwork <Icon name="arrow" /></a>
            </div>
          </div>
          <div className="contact-footer">
            <div className="social-links">
              <a href="https://github.com/gautax" target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a>
              <a href="https://www.linkedin.com/in/yahya-menkari" target="_blank" rel="noreferrer"><Icon name="linkedin" /> LinkedIn</a>
              <a href="https://medium.com/@yahya.menkari" target="_blank" rel="noreferrer"><Icon name="medium" /> Medium</a>
            </div>
            <span>Good work starts with a conversation.</span>
          </div>
        </div>
      </section>
      <p className="sr-only" id="global-status" role="status">{status}</p>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer container">
      <a className="studio-brand" href="#home" aria-label="Yahya Menkari, back to top"><Brand /></a>
      <span>&copy; 2026 Yahya Menkari</span>
      <a className="text-link" href={assetUrl('licenses/COMPONENTS.txt')} target="_blank" rel="noreferrer">Colophon</a>
      <a className="text-link" href="#home">Back to top <Icon name="arrow" /></a>
    </footer>
  );
}
