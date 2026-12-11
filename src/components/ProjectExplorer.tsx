import { useEffect, useRef, useState, type Dispatch, type KeyboardEvent, type MouseEvent } from 'react';
import { caseNotes, projectDecisions } from '../data/case-notes.ts';
import { projectIds, isProjectId, type ProjectFilter, type ProjectId } from '../data/types.ts';
import { getProject, visibleProjectIds, type ExplorerAction, type ExplorerState } from '../state/explorer.ts';
import { Icon } from './Icon.tsx';
import { ProjectPreview } from './ProjectPreview.tsx';
import { PreviewDialog } from './PreviewDialog.tsx';

const tabLabels: Record<ProjectId, readonly [string, string]> = {
  outreach: ['Job outreach', 'Intelligent automation'], weather: ['Forecasting', 'Time-series research'], symptom: ['Symptom checker', 'Graph + vector RAG'],
  agents: ['Medical agents', 'Task orchestration'], prescription: ['Prescription reader', 'Cloud OCR'], rag: ['Agentic RAG', 'Notebook exploration'],
};
const filters: readonly (readonly [ProjectFilter, string])[] = [['all', 'All work'], ['automation', 'Automation'], ['ml', 'ML'], ['genai', 'GenAI'], ['cloud', 'Cloud']];

function ProjectDirectory() {
  return <div id="project-directory" className="project-directory"><h3>More project studies</h3>{projectIds.filter((id) => id !== 'outreach').map((id) => {
    const project = getProject(id);
    return <details key={id}><summary>{project.title}</summary><p>{project.description}</p><p>{project.evidence.map(([value, label]) => `${value} ${label}`).join(' / ')}</p><p>{project.links.map(([label, href], i) => <span key={href}>{i > 0 && ' / '}<a href={href} target="_blank" rel="noreferrer">{label}</a></span>)}</p></details>;
  })}</div>;
}

export function ProjectExplorer({ state, dispatch, enhanced, compact, reducedMotion }: {
  state: ExplorerState; dispatch: Dispatch<ExplorerAction>; enhanced: boolean; compact: boolean; reducedMotion: boolean;
}) {
  const project = getProject(state.projectId);
  const visible = visibleProjectIds(state.filter);
  const toolIndex = state.selectedTools[state.projectId] ?? 0;
  const activeStages = project.stages[toolIndex] ?? [];
  const [toolName, toolExplanation] = project.stack[toolIndex] ?? project.stack[0]!;
  const [previewOpen, setPreviewOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const notes = useRef<HTMLDetailsElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const previousProject = useRef(state.projectId);

  useEffect(() => {
    if (previousProject.current === state.projectId) return;
    previousProject.current = state.projectId;
    if (notes.current) notes.current.open = false;
    setPreviewOpen(false);
    if (!enhanced || reducedMotion || !panel.current?.animate) return;
    const animation = panel.current.animate([{ opacity: .5, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)' });
    return () => animation.cancel();
  }, [state.projectId, enhanced, reducedMotion]);

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, id: ProjectId) {
    const index = visible.indexOf(id);
    const positions: Record<string, number> = { ArrowRight: (index + 1) % visible.length, ArrowLeft: (index - 1 + visible.length) % visible.length, Home: 0, End: visible.length - 1 };
    const nextIndex = positions[event.key];
    if (nextIndex === undefined) return;
    const next = visible[nextIndex];
    if (!next) return;
    event.preventDefault();
    dispatch({ type: 'select-project', id: next });
    document.getElementById(`tab-${next}`)?.focus({ preventScroll: true });
  }
  function openPreview(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setPreviewOpen(true);
  }
  function closePreview() {
    setPreviewOpen(false);
    const target = opener.current?.isConnected ? opener.current : expand.current;
    target?.focus({ preventScroll: true });
  }
  const forecast = (hour: number) => dispatch({ type: 'forecast', hour });
  const desktopPanel = enhanced && !compact;
  return <>
    <section id="projects" className="work-section section"><div className="container">
      <div className="section-heading reveal"><div><p className="eyebrow"><span>01 /</span> The work</p><h2>Selected systems.</h2></div><p>Six projects. The problems, decisions<br className="desktop-break" /> and connections behind the code.</p></div>
      <div className="work-toolbar enhanced-only"><span className="work-count"><span id="project-count">{String(visible.length).padStart(2, '0')}</span> / projects</span><div className="filters" role="group" aria-label="Filter projects">{filters.map(([filter, label]) => <button key={filter} type="button" data-filter={filter} aria-pressed={state.filter === filter} onClick={() => dispatch({ type: 'filter', filter })}>{label}</button>)}</div></div>
      <div className="project-explorer">
        <div className="mobile-project-picker enhanced-only"><label htmlFor="project-picker">Explore a project <span id="project-position">{`${String(visible.indexOf(state.projectId) + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`}</span></label><select id="project-picker" aria-controls="project-panel" value={state.projectId} onChange={(event) => { const id = event.currentTarget.value; if (isProjectId(id)) dispatch({ type: 'select-project', id }); }}>{visible.map((id) => <option key={id} value={id}>{getProject(id).title}</option>)}</select></div>
        <div className="project-tabs enhanced-only" role="tablist" aria-label="Projects" aria-orientation="horizontal">{projectIds.map((id, i) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls="project-panel" aria-selected={state.projectId === id} tabIndex={state.projectId === id ? 0 : -1} data-project={id} hidden={!visible.includes(id)} onClick={() => dispatch({ type: 'select-project', id })} onKeyDown={(event) => onTabKey(event, id)}><span className="tab-number">{String(i + 1).padStart(2, '0')}</span><strong>{tabLabels[id][0]}</strong><small>{tabLabels[id][1]}</small></button>)}</div>
        <div id="project-panel" className="project-panel" role={desktopPanel ? 'tabpanel' : 'region'} aria-labelledby={desktopPanel ? `tab-${state.projectId}` : 'project-title'} tabIndex={desktopPanel ? 0 : undefined} ref={panel}>
          <div className="project-overview"><div className="project-summary"><p id="project-category" className="eyebrow project-category">{project.category}</p><h3 id="project-title" tabIndex={-1}>{project.title}</h3><p id="project-description" className="project-description">{project.description}</p><p id="project-decision" className="project-decision"><strong>Key decision</strong><span>{projectDecisions[state.projectId]}</span></p><dl id="project-evidence" className="project-evidence">{project.evidence.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div id="project-links" className="project-links">{project.links.map(([label, href, kind]) => <a key={href} className={kind === 'github' ? 'button button-primary' : 'text-link'} href={href} target="_blank" rel="noreferrer">{kind === 'video' && <Icon name="play" />}{label}{kind !== 'video' && <Icon name="arrow" />}</a>)}</div></div>
            <figure className="project-visual"><div className="preview-heading"><span><span className="status-dot" /> <span id="preview-kind">{project.preview.label}</span></span><button type="button" className="icon-button preview-expand enhanced-only" aria-label={`Expand ${project.title} preview`} title="Expand project preview" onClick={openPreview} ref={expand}><Icon name="arrow" /></button></div><ProjectPreview project={project} toolIndex={toolIndex} hour={state.hour} onHourChange={forecast} onExpand={openPreview} enhanced={enhanced} /><figcaption id="preview-caption">{project.preview.caption}</figcaption></figure>
          </div>
          <div className="architecture-section"><div className="subsection-heading"><h4>Stack, in context.</h4><span id="stack-count">{project.stack.length} technologies</span></div><ol id="project-flow" className="project-flow" aria-label="System architecture">{project.flow.map((label, i) => {
            const active = activeStages.some((stage) => stage === i);
            return <li key={label} className={active ? 'active' : undefined} aria-label={label + (active ? ` - uses ${toolName}` : '')}><span>{String(i + 1).padStart(2, '0')}</span>{label}</li>;
          })}</ol><div className="stack-context"><div id="project-stack" className="project-stack" role="group" aria-label="Project technologies">{project.stack.map(([name], i) => enhanced ? <button key={name} type="button" className="stack-tool" aria-controls="stack-detail" aria-pressed={i === toolIndex} onClick={() => dispatch({ type: 'select-tool', index: i })}>{name}</button> : <span key={name}>{name}</span>)}</div><div id="stack-detail" className="stack-detail" aria-live="polite" aria-atomic="true"><span className="stack-detail-label">Implementation / {toolName}</span><p>{toolExplanation}</p></div></div></div>
          <details className="engineering-notes" ref={notes}><summary><span>Engineering notes</span><span className="notes-summary">Problem, decisions & scope</span><Icon name="down" /></summary><div className="notes-grid" id="case-notes">{caseNotes[state.projectId].map(([title, text]) => <div key={title}><h4>{title}</h4><p>{text}</p></div>)}</div></details>
        </div>
      </div><p className="project-status sr-only" role="status">{enhanced ? `${visible.length} projects shown. ${project.title} selected. ${project.stack.length} technologies.` : ''}</p>
      <ProjectDirectory />
    </div></section>
    <PreviewDialog project={project} toolIndex={toolIndex} hour={state.hour} onHourChange={forecast} open={previewOpen} onClose={closePreview} />
  </>;
}
