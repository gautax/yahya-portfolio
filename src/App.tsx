import { useCallback, useEffect, useReducer, useState } from 'react';
import { flushSync } from 'react-dom';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { Symbols } from './components/Icon.tsx';
import { ProjectExplorer } from './components/ProjectExplorer.tsx';
import type { ProjectNavigate } from './components/ProjectLink.tsx';
import { About, Capabilities, Contact, Footer } from './components/StaticSections.tsx';
import { isProjectId } from './data/types.ts';
import { useMediaQuery } from './hooks/useMediaQuery.ts';
import { usePageMotion } from './hooks/usePageMotion.ts';
import { explorerReducer, initialExplorerState } from './state/explorer.ts';

export function App() {
  const [enhanced, setEnhanced] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const compact = useMediaQuery('(max-width: 850px)');
  const [state, dispatch] = useReducer(explorerReducer, initialExplorerState);

  useEffect(() => {
    const restore = () => {
      const value = new URL(location.href).searchParams.get('project');
      dispatch({ type: 'select-project', id: isProjectId(value) ? value : 'outreach', resetFilter: true });
    };
    restore();
    setEnhanced(true);
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useEffect(() => {
    if (!enhanced) return;
    document.documentElement.dataset.enhanced = 'true';
    return () => { delete document.documentElement.dataset.enhanced; };
  }, [enhanced]);
  useEffect(() => {
    if (!enhanced) return;
    const url = new URL(location.href);
    if (state.projectId === 'outreach') url.searchParams.delete('project');
    else url.searchParams.set('project', state.projectId);
    history.replaceState(null, '', url);
  }, [state.projectId, enhanced]);
  usePageMotion(enhanced, reducedMotion);

  const navigate: ProjectNavigate = useCallback((event, id) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    flushSync(() => dispatch({ type: 'select-project', id, resetFilter: true }));
    const url = new URL(location.href);
    url.searchParams.set('project', id);
    url.hash = 'projects';
    history.replaceState(null, '', url);
    document.getElementById('project-title')?.focus({ preventScroll: true });
    document.getElementById('projects')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  }, [reducedMotion]);

  return <>
    <Symbols />
    <a className="skip-link" href="#main">Skip to content</a>
    <Header />
    <main id="main">
      <Hero enhanced={enhanced} onProjectNavigate={navigate} />
      <ProjectExplorer state={state} dispatch={dispatch} enhanced={enhanced} compact={compact} reducedMotion={reducedMotion} />
      <Capabilities onProjectNavigate={navigate} />
      <About onProjectNavigate={navigate} />
      <Contact />
    </main>
    <Footer />
  </>;
}
