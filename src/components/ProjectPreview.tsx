import type { MouseEventHandler } from 'react';
import { sampleForecast } from '../data/projects.ts';
import type { FlowStage, Project } from '../data/types.ts';
import { assetUrl } from '../lib/urls.ts';
import { Icon } from './Icon.tsx';

export function previewSource(source: string): string {
  return source.startsWith('assets/') ? assetUrl(source.slice('assets/'.length)) : source;
}

const point = (index: number): readonly [number, number] => [44 + index * 18, 24 + (28 - (sampleForecast[index] ?? sampleForecast[0]!)) / 16 * 180];
const forecastPoints = sampleForecast.map((_, i) => point(i).join(',')).join(' ');

function Forecast({ id, source, hour, onHourChange }: { id: string; source: string; hour: number; onHourChange: (hour: number) => void }) {
  const index = Math.max(0, Math.min(23, hour - 1));
  const [x, y] = point(index);
  return <div data-forecast-preview="">
    <div className="chart-label"><span>Temperature / Celsius</span><span>Model prediction</span></div>
    <svg className="forecast-chart" viewBox="0 0 490 245" role="img" aria-label="Repository sample: 24 hourly temperature predictions, falling from about 25 to 14 Celsius before rising to 24 Celsius">
      <path className="chart-grid" d="M44 24H458M44 114H458M44 204H458" /><text x="0" y="28">28</text><text x="0" y="118">20</text><text x="0" y="208">12</text><text x="44" y="237">t+1</text><text x="233" y="237">t+12</text><text x="426" y="237">t+24</text><polyline className="forecast-line" points={forecastPoints} /><line className="forecast-guide" x1={x} x2={x} y1="24" y2="204" /><circle className="forecast-marker" cx={x} cy={y} r="5" />
    </svg>
    <div className="forecast-controls"><label className="sr-only" htmlFor={`forecast-${id}`}>Forecast hour</label><input id={`forecast-${id}`} type="range" min="1" max="24" step="1" value={hour} aria-label="Forecast hour" onChange={(event) => onHourChange(Number(event.currentTarget.value))} /><output aria-live="polite">{`t+${hour} / ${(sampleForecast[index] ?? sampleForecast[0]!).toFixed(1)} C`}</output></div>
    <a className="forecast-source" href={source} target="_blank" rel="noreferrer">Source: repository sample output <Icon name="arrow" /></a>
  </div>;
}

function DiagramNode({ stage, title, subtitle, index, active }: { stage: FlowStage; title: string; subtitle: string; index?: string; active: readonly FlowStage[] }) {
  return <div className={`diagram-node${active.includes(stage) ? ' is-active' : ''}`} data-preview-stage={stage}>{index && <span className="diagram-index">{index}</span>}<div><strong>{title}</strong><small>{subtitle}</small></div></div>;
}

function Diagram({ project, active }: { project: Project; active: readonly FlowStage[] }) {
  const node = (stage: FlowStage, title: string, subtitle: string, index?: string) => <DiagramNode stage={stage} title={title} subtitle={subtitle} index={index} active={active} />;
  if (project.preview.kind === 'retrieval') return <div className="system-diagram retrieval-diagram">
    {node(0, 'Symptoms in natural language', 'Flask / extraction', 'IN')}
    <div className="retrieval-branches">{node(1, 'Neo4j', 'Relationships')}{node(1, 'Qdrant', 'Vector matches')}{node(2, 'PubMed', 'Literature')}</div>
    <div className="retrieval-convergence" aria-hidden="true" />
    {node(3, 'Gemini + retrieved context', 'Medical-information prototype / not clinical validation', 'OUT')}
  </div>;
  if (project.preview.kind === 'agents') return <div className="system-diagram">
    {node(0, 'Shared patient context', 'Streamlit / session state', 'IN')}
    <div className="crew-diagram"><div><p className="crew-label">01 / Medical crew</p>{node(1, 'Diagnostician', 'Assessment support')}{node(1, 'Treatment advisor', 'Plan drafting')}</div><div><p className="crew-label">02 / Appointment crew</p>{node(2, 'Referral agent', 'Specialist research')}{node(2, 'Appointment agent', 'Email draft / not sent')}</div></div>
    <p className="crew-transition">User-controlled transition between crews</p>
    {node(3, 'Report + appointment draft', 'DOCX / medical disclaimer', 'OUT')}
  </div>;
  const nodes = project.preview.kind === 'document'
    ? [['Prescription image', 'Cloud Storage'], ['Extract medication text', 'Cloud Vision / OCR'], ['Look up medication', 'Firestore'], ['Translate details', 'Translate API / six languages']]
    : [['One research paper', 'PDF / sentence chunks'], ['Two indexes', 'SummaryIndex + VectorStoreIndex'], ['Route the question', 'LLMSingleSelector'], ['Query the selected tool', 'Summary or passage retrieval / study']];
  return <div className="system-diagram">{nodes.map(([title, subtitle], i) => <div key={i} className={`diagram-node${active.includes(i as FlowStage) ? ' is-active' : ''}`} data-preview-stage={i}><span className="diagram-index">{`0${i + 1}`}</span><div><strong>{title}</strong><small>{subtitle}</small></div><span className="diagram-port" aria-hidden="true" /></div>)}</div>;
}

export function ProjectPreview({ project, toolIndex, hour, onHourChange, modal = false, onExpand, enhanced = false, instanceId }: {
  project: Project; toolIndex: number; hour: number; onHourChange: (hour: number) => void; modal?: boolean; onExpand?: MouseEventHandler<HTMLButtonElement>; enhanced?: boolean; instanceId?: string;
}) {
  const id = instanceId ?? (modal ? 'dialog-preview' : 'project-preview');
  const image = <img src={previewSource(project.preview.source)} alt="Outreach system data flow: article discovery, company qualification, opportunity creation, contact research, human-reviewed sending and reply follow-up, with shared Google Sheets storage" width="829" height="453" loading="lazy" decoding="async" />;
  return <div id={id} className={`preview-content${project.preview.kind === 'image' ? ' image-preview' : ''}`}>
    {project.preview.kind === 'image'
      ? modal || !enhanced ? image : <button type="button" className="workflow-open" aria-label="Inspect the complete system data flow" aria-haspopup="dialog" onClick={onExpand}>{image}</button>
      : project.preview.kind === 'forecast'
        ? <Forecast id={id} source={project.preview.source} hour={hour} onHourChange={onHourChange} />
        : <Diagram project={project} active={project.stages[toolIndex] ?? []} />}
  </div>;
}
