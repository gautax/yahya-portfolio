import { useEffect, useRef, useState } from 'react';
import { signalStudies } from '../data/case-notes.ts';
import type { SignalId, SignalStudy } from '../data/types.ts';
import { assetUrl } from '../lib/urls.ts';
import { Icon } from './Icon.tsx';
import { ProjectLink, type ProjectNavigate } from './ProjectLink.tsx';

function ResumeMenu() {
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const outside = (event: globalThis.MouseEvent) => { if (details.current && !event.composedPath().includes(details.current)) details.current.open = false; };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !details.current?.open) return;
      if (details.current.contains(document.activeElement)) details.current.querySelector('summary')?.focus();
      details.current.open = false;
    };
    document.addEventListener('click', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', escape); };
  }, []);
  return <details className="resume-menu" ref={details}>
    <summary className="text-link">Get my resume <Icon name="download" /></summary>
    <div className="resume-options"><a href={assetUrl('YahyaMenkari-CV-2026-ATS.pdf')} target="_blank" rel="noreferrer">ATS version <Icon name="arrow" /></a><a href={assetUrl('YahyaMenkari-CV-2026.pdf')} target="_blank" rel="noreferrer">Visual version <Icon name="arrow" /></a></div>
  </details>;
}

function ArchitectureStudy({ enhanced, onProjectNavigate }: { enhanced: boolean; onProjectNavigate: ProjectNavigate }) {
  const [study, setStudy] = useState<SignalId>('outreach');
  const [stage, setStage] = useState<0 | 1 | 2>(1);
  const [paused, setPaused] = useState(false);
  const [outside, setOutside] = useState(false);
  const workbench = useRef<HTMLDivElement>(null);
  const data: SignalStudy = signalStudies[study];
  useEffect(() => {
    let visible = true;
    const update = () => setOutside(!visible || document.hidden);
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; update(); }) : null;
    if (workbench.current) observer?.observe(workbench.current);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  const pauseLabel = paused ? 'Resume architecture animation' : 'Pause architecture animation';
  return <div className={`signal-workbench${paused ? ' is-paused' : ''}${outside ? ' is-outside' : ''}`} aria-label="Project architecture studies" ref={workbench}>
    <div className="signal-toolbar"><span className="signal-label">Anatomy of a system <span className="toolbar-separator">/</span> <span id="signal-project-name">{data.name}</span></span><div className="signal-controls enhanced-only"><div className="signal-modes" role="group" aria-label="Architecture study">{([['outreach', 'Automate'], ['weather', 'Predict'], ['symptom', 'Retrieve']] as const).map(([id, label]) => <button key={id} type="button" data-signal={id} aria-pressed={study === id} onClick={() => setStudy(id)}>{label}</button>)}</div><button type="button" className="icon-button signal-pause" aria-label={pauseLabel} aria-pressed={paused} title={pauseLabel} onClick={() => setPaused((value) => !value)}><Icon name={paused ? 'play' : 'pause'} /></button></div></div>
    <div className="signal-map">
      <svg className="signal-routes" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true"><path className="route-base" d="M80 90H1120" /></svg><span className="route-trace" aria-hidden="true" />
      {data.nodes.map(([title, subtitle], i) => <button className="signal-node" data-signal-stage={i} key={i} type="button" disabled={!enhanced} aria-pressed={stage === i} onClick={() => setStage(i as 0 | 1 | 2)}>
        <span className="node-index">{(['01 / INPUT', '02 / INTELLIGENCE', '03 / OUTPUT'] as const)[i]}</span>
        <span className={`node-glyph${i === 1 ? ' node-core' : i === 2 ? ' node-output' : ''}`} aria-hidden="true">{Array.from({ length: i === 1 ? 4 : 3 }, (_, index) => <i key={index} />)}</span>
        <strong>{title}</strong><small>{subtitle}</small>
      </button>)}
    </div>
    <div className="signal-footer"><p id="signal-detail" aria-live="polite">{data.nodes[stage][2]}</p><ProjectLink id={study} anchorId="signal-case-link" onNavigate={onProjectNavigate} className="">Inside this project <Icon name="arrow" /></ProjectLink></div>
  </div>;
}

export function Hero({ enhanced, onProjectNavigate }: { enhanced: boolean; onProjectNavigate: ProjectNavigate }) {
  return <section id="home" className="hero"><div className="container hero-inner">
    <span className="hero-portrait-frame"><img className="hero-portrait" src={assetUrl('portrait-160.webp')} alt="Illustrated portrait of Yahya Menkari" width="160" height="160" decoding="async" /></span>
    <div className="hero-topline"><p className="eyebrow"><span className="status-dot" /> AI & Big Data Engineer</p><span className="hero-location">Based in Morocco <span className="location-cross">+</span> Thinking globally</span></div>
    <h1><span>Yahya</span> <span className="surname">Menkari<span className="name-period">.</span></span></h1>
    <div className="hero-intro"><p>I turn complex data<br />into <span>useful systems.</span></p><div className="hero-summary"><p><span className="desktop-only">Applied AI, machine learning and automation.<br /></span> Research experience in Morocco and Bulgaria.</p><div className="hero-actions"><a className="button button-signal" href="#projects">Explore the work <Icon name="down" /></a><ResumeMenu /></div></div></div>
    <ArchitectureStudy enhanced={enhanced} onProjectNavigate={onProjectNavigate} />
    <div className="hero-footnote"><span className="availability"><span className="status-dot" /> Open to AI & ML opportunities</span><div className="social-links" aria-label="Professional profiles"><a href="https://github.com/gautax" target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a><a href="https://www.linkedin.com/in/yahya-menkari" target="_blank" rel="noreferrer"><Icon name="linkedin" /> LinkedIn</a><a href="https://medium.com/@yahya.menkari" target="_blank" rel="noreferrer"><Icon name="medium" /> Medium</a><a href="https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share" target="_blank" rel="noreferrer">Upwork <Icon name="arrow" /></a></div></div>
  </div></section>;
}
