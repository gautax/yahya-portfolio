import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Symbols } from "./components/Icon.tsx";
import type { ProjectNavigate } from "./components/ProjectLink.tsx";
import {
  About,
  Capabilities,
  Contact,
  Footer,
} from "./components/StaticSections.tsx";
import { isProjectId, type ProjectId } from "./data/types.ts";
import { useMediaQuery } from "./hooks/useMediaQuery.ts";
import { explorerReducer, initialExplorerState } from "./state/explorer.ts";
import { Header } from "./field/Header.tsx";
import { CaseStudy } from "./studio/Work.tsx";
import { Hero } from "./field/Hero.tsx";
import { Work } from "./field/Work.tsx";

export function App() {
  const [enhanced, setEnhanced] = useState(false);
  const [open, setOpen] = useState<ProjectId | null>(null);
  const [xray, setXray] = useState(false);
  const [state, dispatch] = useReducer(explorerReducer, initialExplorerState);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const restore = () => {
      const value = new URL(location.href).searchParams.get("project");
      const id = isProjectId(value) ? value : null;
      if (id) dispatch({ type: "select-project", id, resetFilter: true });
      setOpen(id);
    };
    restore();
    setEnhanced(true);
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (!enhanced) return;
    document.documentElement.dataset.enhanced = "true";
    return () => {
      delete document.documentElement.dataset.enhanced;
    };
  }, [enhanced]);

  const navigate: ProjectNavigate = useCallback((event, id) => {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    opener.current = event.currentTarget;
    const url = new URL(location.href);
    url.searchParams.set("project", id);
    url.hash = "projects";
    history.pushState({ portfolioCase: true }, "", url);
    flushSync(() => {
      dispatch({ type: "select-project", id, resetFilter: true });
      setOpen(id);
    });
  }, []);
  const close = useCallback(() => {
    if (open === null) return;
    setOpen(null);
    if (history.state?.portfolioCase) history.back();
    else {
      const url = new URL(location.href);
      url.searchParams.delete("project");
      history.replaceState(null, "", url);
    }
    requestAnimationFrame(() => {
      const target = opener.current?.isConnected
        ? opener.current
        : document.querySelector<HTMLElement>("#projects h2");
      target?.focus({ preventScroll: true });
    });
  }, [open]);
  const next = useCallback((id: ProjectId) => {
    const url = new URL(location.href);
    url.searchParams.set("project", id);
    history.replaceState(history.state, "", url);
    flushSync(() => {
      dispatch({ type: "select-project", id, resetFilter: true });
      setOpen(id);
    });
    document.getElementById("project-title")?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <Symbols />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header enhanced={enhanced} />
      <main id="main">
        <Hero
          enhanced={enhanced}
          reduced={reduced}
          xray={xray}
          onXray={() => setXray(!xray)}
          onProjectNavigate={navigate}
        />
        <Work
          state={state}
          dispatch={dispatch}
          reduced={reduced}
          xray={xray}
          onXray={() => setXray(!xray)}
          onProjectNavigate={navigate}
        />
        <Capabilities onProjectNavigate={navigate} />
        <About onProjectNavigate={navigate} />
        <Contact />
      </main>
      <Footer />
      <CaseStudy
        open={open !== null}
        state={state}
        dispatch={dispatch}
        reduced={reduced}
        onClose={close}
        onNext={next}
      />
    </>
  );
}
