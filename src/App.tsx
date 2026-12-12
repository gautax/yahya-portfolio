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
import { useProjectTransition } from "./hooks/useProjectTransition.ts";
import { explorerReducer, initialExplorerState } from "./state/explorer.ts";
import { Header } from "./field/Header.tsx";
import { CaseStudy } from "./studio/Work.tsx";
import { Hero } from "./field/Hero.tsx";
import { Work } from "./field/Work.tsx";

export function App() {
  const [enhanced, setEnhanced] = useState(false);
  const [open, setOpen] = useState<ProjectId | null>(null);
  const [state, dispatch] = useReducer(explorerReducer, initialExplorerState);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const opener = useRef<HTMLElement | null>(null);
  const cover = useRef<HTMLElement | null>(null);
  const activeCase = useRef<ProjectId | null>(null);
  const { run: transition, cancel: cancelTransition } = useProjectTransition();
  const setCase = useCallback((id: ProjectId | null) => {
    activeCase.current = id;
    setOpen(id);
  }, []);
  useEffect(() => {
    const restore = () => {
      const value = new URL(location.href).searchParams.get("project");
      const id = isProjectId(value) ? value : null;
      if (id) dispatch({ type: "select-project", id, resetFilter: true });
      cancelTransition(activeCase.current === id);
      setCase(id);
    };
    restore();
    setEnhanced(true);
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [cancelTransition, setCase]);
  useEffect(() => {
    if (!enhanced) return;
    document.documentElement.dataset.enhanced = "true";
    return () => {
      delete document.documentElement.dataset.enhanced;
    };
  }, [enhanced]);

  const navigate: ProjectNavigate = useCallback(
    (event, id) => {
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
      const link = event.currentTarget;
      cover.current =
        link.closest<HTMLElement>(".workbench-card, .gallery-artwork") ??
        link
          .closest(".gallery-project")
          ?.querySelector<HTMLElement>(".gallery-artwork") ??
        null;
      transition(cover.current, document.getElementById("case-study"), () => {
        flushSync(() => {
          dispatch({ type: "select-project", id, resetFilter: true });
          setCase(id);
        });
      });
    },
    [setCase, transition],
  );
  const close = useCallback(() => {
    if (open === null) return;
    transition(
      document.getElementById("case-study"),
      cover.current,
      () => {
        flushSync(() => setCase(null));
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
      },
      true,
    );
  }, [open, setCase, transition]);
  const next = useCallback(
    (id: ProjectId) => {
      cancelTransition();
      cover.current = null;
      const url = new URL(location.href);
      url.searchParams.set("project", id);
      history.replaceState(history.state, "", url);
      flushSync(() => {
        dispatch({ type: "select-project", id, resetFilter: true });
        setCase(id);
      });
      document.getElementById("project-title")?.focus({ preventScroll: true });
    },
    [cancelTransition, setCase],
  );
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
          inactive={open !== null}
          onProjectNavigate={navigate}
        />
        <Work
          state={state}
          dispatch={dispatch}
          reduced={reduced}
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
