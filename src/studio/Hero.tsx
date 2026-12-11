import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { AnimatedBackground } from "./AnimatedBackground.tsx";
import { ScenePoster } from "./ScenePoster.tsx";
import { Icon } from "../components/Icon.tsx";
import {
  ProjectLink,
  type ProjectNavigate,
} from "../components/ProjectLink.tsx";
import { assetUrl } from "../lib/urls.ts";

const Scene = lazy(() =>
  import("../components/IntelligenceScene.tsx").then((module) => ({
    default: module.IntelligenceScene,
  })),
);
const studies = [
  {
    id: "outreach",
    name: "Automate",
    title: "Evidence to outreach",
    path: ["Company research", "Grounded drafting", "Human review"],
  },
  {
    id: "weather",
    name: "Predict",
    title: "Observations to foresight",
    path: ["Station data", "Temporal features", "24-hour forecast"],
  },
  {
    id: "symptom",
    name: "Retrieve",
    title: "Knowledge to context",
    path: ["Graph + vectors", "Source literature", "Contextual response"],
  },
] as const;

export function Brand() {
  return (
    <>
      <svg className="brand-symbol" viewBox="0 0 40 40" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <ellipse
            cx="20"
            cy="20"
            rx="16"
            ry="7"
            transform="rotate(-32 20 20)"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="16"
            ry="7"
            transform="rotate(32 20 20)"
          />
          <path d="M20 4v32" />
        </g>
      </svg>
      <span>Yahya Menkari</span>
    </>
  );
}

export function Header({ enhanced }: { enhanced: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.current?.open) return;
      menu.current.open = false;
      menu.current.querySelector("summary")?.focus();
    };
    const outside = (event: MouseEvent) => {
      if (menu.current && !event.composedPath().includes(menu.current))
        menu.current.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    const scroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function theme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* Preference remains usable without storage. */
    }
  }
  const links = (
    <>
      <a href="#projects">Selected work</a>
      <a href="#expertise">Expertise</a>
      <a href="#about">About</a>
      <a href="#contact">
        Let's talk <Icon name="arrow" />
      </a>
    </>
  );
  return (
    <header className={`studio-header${scrolled ? " is-scrolled" : ""}`}>
      <a className="studio-brand" href="#home" aria-label="Yahya Menkari, home">
        <Brand />
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links}
      </nav>
      <div className="header-tools">
        <a
          className="resume-link"
          href={assetUrl("YahyaMenkari-CV-2026-ATS.pdf")}
          target="_blank"
          rel="noreferrer"
        >
          Resume <Icon name="download" />
        </a>
        {enhanced && (
          <button
            className="icon-button"
            type="button"
            onClick={theme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </button>
        )}
        <details
          className="mobile-menu"
          ref={menu}
          onToggle={(event) => {
            if (event.currentTarget.open)
              event.currentTarget
                .querySelector<HTMLAnchorElement>("nav a")
                ?.focus();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab" || !menu.current?.open) return;
            const items = [
              ...menu.current.querySelectorAll<HTMLElement>("summary, nav a"),
            ];
            const first = items[0],
              last = items.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
        >
          <summary aria-label="Main menu">
            <Icon name="menu" />
          </summary>
          <nav
            aria-label="Mobile navigation"
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {links}
            <a
              href={assetUrl("YahyaMenkari-CV-2026.pdf")}
              target="_blank"
              rel="noreferrer"
            >
              Visual resume <Icon name="download" />
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function Hero({
  enhanced,
  reduced,
  inactive = false,
  onProjectNavigate,
}: {
  enhanced: boolean;
  reduced: boolean;
  inactive?: boolean;
  onProjectNavigate: ProjectNavigate;
}) {
  const [mode, setMode] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sceneActive, setSceneActive] = useState(false);
  const study = studies[mode]!;
  const animationLabel = !sceneActive
    ? "Start interactive architecture study"
    : paused
      ? "Resume architecture animation"
      : "Pause architecture animation";
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!enhanced) return;
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean };
      }
    ).connection;
    setSceneActive(
      !matchMedia("(pointer: coarse)").matches && !connection?.saveData,
    );
  }, [enhanced]);
  useEffect(() => {
    if (!enhanced || reduced || !title.current) return;
    const controls = [...title.current.children].map((element, i) =>
      animate(
        element,
        { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"], y: [30, 0] },
        { duration: 0.85, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] },
      ),
    );
    return () => controls.forEach((control) => control.stop());
  }, [enhanced, reduced]);
  return (
    <section id="home" className="studio-hero">
      <div className="scene-loading">
        <ScenePoster />
      </div>
      {enhanced && sceneActive && (
        <Suspense fallback={null}>
          <Scene mode={mode} paused={paused || inactive} reduced={reduced} />
        </Suspense>
      )}
      <div className="hero-copy">
        <div className="hero-author">
          <img
            src={assetUrl("portrait-160.webp")}
            alt="Illustrated portrait of Yahya Menkari"
            width="40"
            height="40"
          />
          <div>
            <span>Yahya Menkari</span>
            <span>AI & Big Data Engineer</span>
          </div>
        </div>
        <h1 ref={title}>
          <span>AI systems.</span>
          <span>
            <em>Human intent.</em>
          </span>
        </h1>
        <p>
          I connect research, data and design to build intelligent products
          people can actually use.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#projects">
            Explore the work <Icon name="arrow" />
          </a>
          <a className="text-link" href="#about">
            Meet the engineer <Icon name="down" />
          </a>
        </div>
      </div>
      <div className="hero-bottom">
        <div className="hero-study">
          <p className="study-title" aria-live="polite">
            {study.title}
          </p>
          <div
            className="study-controls"
            role="group"
            aria-label="Architecture study"
          >
            <AnimatedBackground value={study.id} reduced={reduced}>
              {studies.map((item, i) => (
                <button
                  type="button"
                  key={item.id}
                  data-id={item.id}
                  aria-pressed={mode === i}
                  disabled={!enhanced}
                  onClick={() => {
                    setMode(i);
                    setSceneActive(true);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </AnimatedBackground>
            <button
              type="button"
              className="icon-button"
              disabled={!enhanced}
              onClick={() => {
                if (!sceneActive) setSceneActive(true);
                else setPaused(!paused);
              }}
              aria-label={animationLabel}
              title={animationLabel}
            >
              <Icon name={!sceneActive || paused ? "play" : "pause"} />
            </button>
          </div>
        </div>
        <div className="hero-mechanism">
          <div className="mechanism-path" aria-live="polite">
            {study.path.map((step, i) => (
              <span key={step}>
                {i > 0 && <i aria-hidden="true" />}
                <span>{step}</span>
              </span>
            ))}
          </div>
          <ProjectLink id={study.id} onNavigate={onProjectNavigate}>
            Inside this project <Icon name="arrow" />
          </ProjectLink>
        </div>
      </div>
      <span className="hero-location">
        Based in Morocco. Research in Morocco & Bulgaria.
      </span>
    </section>
  );
}
