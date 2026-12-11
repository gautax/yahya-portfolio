import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { Icon } from "../components/Icon.tsx";
import {
  ProjectLink,
  type ProjectNavigate,
} from "../components/ProjectLink.tsx";
import { ProjectPoster } from "./ProjectPoster.tsx";
import { getProject } from "../state/explorer.ts";
import type { ProjectId } from "../data/types.ts";

const Workbench = lazy(() => import("./Workbench.tsx"));

const reel: readonly ProjectId[] = [
  "outreach",
  "weather",
  "symptom",
  "agents",
  "prescription",
  "rag",
];
const names = {
  outreach: "An opportunity, better found.",
  weather: "A little ahead of the weather.",
  symptom: "Knowledge, in context.",
  agents: "Four roles. One shared context.",
  prescription: "Beyond the handwritten.",
  rag: "A smarter way through a paper.",
};

export function Perspective({
  xray,
  onToggle,
}: {
  xray: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      className={`perspective-toggle${xray ? " active" : ""}`}
      type="button"
      onClick={onToggle}
      aria-pressed={xray}
      title={
        xray
          ? "Show project artwork"
          : "Reveal the engineering beneath the work"
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 3 9 5-9 5-9-5Z M3 12l9 5 9-5M3 16l9 5 9-5" />
      </svg>
      X-ray <span>{xray ? "On" : "Off"}</span>
    </button>
  );
}

export function Hero({
  enhanced,
  reduced,
  xray,
  onXray,
  onProjectNavigate,
}: {
  enhanced: boolean;
  reduced: boolean;
  xray: boolean;
  onXray: () => void;
  onProjectNavigate: ProjectNavigate;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; scroll: number; moved: boolean } | null>(
    null,
  );
  useEffect(() => {
    if (!enhanced || reduced || !title.current) return;
    const animation = animate(
      [...title.current.children],
      { y: [100, 0], clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] },
      { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: (i) => i * 0.09 },
    );
    return () => animation.stop();
  }, [enhanced, reduced]);
  return (
    <section id="home" className="field-hero">
      <div className="field-intro wrap">
        <h1 ref={title}>
          <span>AI, put</span>
          <span>
            to work<span className="headline-dot">.</span>
          </span>
        </h1>
        <div className="field-intro-side">
          <p>
            I'm Yahya. I turn complex data
            <br className="desktop-break" /> into intelligent things that work.
          </p>
          <p className="intro-role">
            AI & Big Data Engineer
            <br />
            Research in Morocco & Bulgaria.
          </p>
          <a className="round-link" href="#projects">
            Explore the work{" "}
            <span>
              <Icon name="down" />
            </span>
          </a>
        </div>
      </div>
      <div className="reel-heading wrap">
        <span>Selected experiments, real-world questions.</span>
        <div className="reel-controls enhanced-only">
          <button
            className="play-launch"
            type="button"
            ref={playButton}
            onClick={() => setPlaying(true)}
            aria-haspopup="dialog"
            title="Open the interactive workbench"
          >
            <Icon name="play" />
            Play
          </button>
          <Perspective xray={xray} onToggle={onXray} />
          <button
            type="button"
            className="icon-button reel-previous"
            aria-label="Previous projects"
            title="Previous projects"
            onClick={() =>
              track.current?.scrollBy({
                left: -Math.min(innerWidth * 0.65, 620),
                behavior: reduced ? "instant" : "smooth",
              })
            }
          >
            <Icon name="down" />
          </button>
          <button
            type="button"
            className="icon-button reel-next"
            aria-label="Next projects"
            title="Next projects"
            onClick={() =>
              track.current?.scrollBy({
                left: Math.min(innerWidth * 0.65, 620),
                behavior: reduced ? "instant" : "smooth",
              })
            }
          >
            <Icon name="down" />
          </button>
        </div>
      </div>
      <div
        className="project-reel"
        ref={track}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = {
            start: event.clientX,
            scroll: event.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current || event.buttons !== 1) return;
          const dx = event.clientX - drag.current.start;
          if (Math.abs(dx) > 8) drag.current.moved = true;
          if (drag.current.moved) {
            event.preventDefault();
            event.currentTarget.scrollLeft = drag.current.scroll - dx;
          }
        }}
        onClickCapture={(event) => {
          if (drag.current?.moved) {
            event.preventDefault();
            event.stopPropagation();
          }
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
        onPointerUp={() => {
          setTimeout(() => {
            drag.current = null;
          }, 0);
        }}
      >
        {reel.map((id, i) => (
          <ProjectLink
            key={id}
            id={id}
            onNavigate={onProjectNavigate}
            className="reel-project"
            draggable={false}
          >
            <ProjectPoster id={id} xray={xray} reduced={reduced} />
            <div className="reel-caption">
              <span>{names[id]}</span>
              <Icon name="arrow" />
            </div>
            <span className="sr-only">{getProject(id).title}</span>
            <span className="reel-position" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
          </ProjectLink>
        ))}
      </div>
      <div className="hero-bottomline wrap">
        <span>
          <i /> Open to AI & ML opportunities
        </span>
        <a href="#about">
          A curious mind, a builder's instinct <Icon name="arrow" />
        </a>
      </div>
      {playing && (
        <Suspense
          fallback={
            <span className="workbench-pending" role="status">
              Opening workbench...
            </span>
          }
        >
          <Workbench
            reduced={reduced}
            onProjectNavigate={onProjectNavigate}
            onClose={(restore = true) => {
              setPlaying(false);
              if (restore)
                requestAnimationFrame(() => playButton.current?.focus());
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
