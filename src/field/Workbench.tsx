import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { Icon } from "../components/Icon.tsx";
import {
  ProjectLink,
  type ProjectNavigate,
} from "../components/ProjectLink.tsx";
import { projectIds } from "../data/types.ts";
import { getProject } from "../state/explorer.ts";
import { ProjectArtwork } from "./ProjectArtwork.tsx";

const names = [
  "Outreach",
  "Forecasting",
  "Retrieval",
  "AI agents",
  "Prescription OCR",
  "Agentic RAG",
];

export default function Workbench({
  reduced,
  onClose,
  onProjectNavigate,
}: {
  reduced: boolean;
  onClose: (restore?: boolean) => void;
  onProjectNavigate: ProjectNavigate;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const engine = useRef<Matter.Engine | null>(null);
  const bodies = useRef<Matter.Body[]>([]);
  const grab = useRef<{
    constraint: Matter.Constraint;
    body: Matter.Body;
  } | null>(null);
  const reset = useRef<() => void>(() => {});
  const wake = useRef<() => void>(() => {});
  const [paused, setPaused] = useState(reduced);
  const settings = useRef({ paused, reduced });
  useEffect(() => {
    if (reduced) setPaused(true);
  }, [reduced]);
  useEffect(() => {
    settings.current = { paused, reduced };
    if (paused)
      bodies.current.forEach((body) => {
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(body, 0);
      });
    wake.current();
  }, [paused, reduced]);
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node?.close();
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const world = Matter.Engine.create({ enableSleeping: true });
    engine.current = world;
    let frame = 0,
      previous = 0,
      disposed = false;
    function paint() {
      bodies.current.forEach((body, i) => {
        const node = cards.current[i];
        if (node)
          node.style.transform = `translate3d(${body.position.x - node.offsetWidth / 2}px,${body.position.y - node.offsetHeight / 2}px,0) rotate(${body.angle}rad)`;
      });
    }
    function tick(now: number) {
      frame = 0;
      if (disposed || document.hidden) return;
      if (now - previous < 1000 / 60) {
        frame = requestAnimationFrame(tick);
        return;
      }
      previous = now;
      const { paused: stopped } = settings.current;
      world.gravity.y = stopped ? 0 : 0.55;
      if (!stopped || grab.current) Matter.Engine.update(world, 1000 / 60);
      paint();
      if (
        grab.current ||
        (!stopped && bodies.current.some((body) => !body.isSleeping))
      )
        frame = requestAnimationFrame(tick);
    }
    function request() {
      if (!frame && !disposed && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    wake.current = request;
    function arrange() {
      if (!host) return;
      grab.current = null;
      Matter.Composite.clear(world.world, false);
      const width = host.clientWidth,
        height = host.clientHeight;
      const tileWidth = Math.min(
        270,
        Math.max(135, width < 650 ? width * 0.38 : width * 0.21),
      );
      const tileHeight = tileWidth / 1.3 + 38;
      host.style.setProperty("--tile-width", `${tileWidth}px`);
      const columns = width < 650 ? 2 : 3;
      bodies.current = projectIds.map((_, i) => {
        const x = width * (((i % columns) + 0.5) / columns);
        const rows = Math.ceil(projectIds.length / columns);
        const y = Math.max(
          tileHeight / 2 + 14,
          height * ((Math.floor(i / columns) + 0.5) / rows),
        );
        return Matter.Bodies.rectangle(x, y, tileWidth, tileHeight, {
          restitution: 0.45,
          friction: 0.4,
          frictionAir: 0.025,
          angle: settings.current.reduced ? 0 : i % 2 ? 0.06 : -0.05,
          sleepThreshold: 80,
          chamfer: { radius: 6 },
        });
      });
      Matter.Composite.add(world.world, [
        ...bodies.current,
        Matter.Bodies.rectangle(width / 2, height + 50, width + 200, 100, {
          isStatic: true,
        }),
        Matter.Bodies.rectangle(width / 2, -50, width + 200, 100, {
          isStatic: true,
        }),
        Matter.Bodies.rectangle(-50, height / 2, 100, height + 200, {
          isStatic: true,
        }),
        Matter.Bodies.rectangle(width + 50, height / 2, 100, height + 200, {
          isStatic: true,
        }),
      ]);
      paint();
      request();
    }
    reset.current = arrange;
    const observer = new ResizeObserver(arrange);
    observer.observe(host);
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else request();
    };
    document.addEventListener("visibilitychange", visibility);
    arrange();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      Matter.Composite.clear(world.world, false);
      Matter.Engine.clear(world);
      engine.current = null;
      wake.current = () => {};
      reset.current = () => {};
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      id="workbench"
      aria-labelledby="workbench-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="workbench-header">
        <h2 id="workbench-title">
          Work, in motion<span>.</span>
        </h2>
        <div>
          <button
            className="icon-button"
            type="button"
            title="Reset arrangement"
            aria-label="Reset arrangement"
            onClick={() => reset.current()}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 11a8 8 0 1 1 2 7M4 4v7h7" />
            </svg>
          </button>
          <button
            className="icon-button"
            type="button"
            title={paused ? "Resume physics" : "Pause physics"}
            aria-label={paused ? "Resume physics" : "Pause physics"}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} />
          </button>
          <button
            className="icon-button"
            type="button"
            title="Close workbench"
            aria-label="Close workbench"
            onClick={() => onClose()}
          >
            <Icon name="close" />
          </button>
        </div>
      </header>
      <p className="sr-only" id="workbench-controls">
        Drag a project or focus it and use arrow keys to move it. Open its case
        study for the complete work.
      </p>
      <div
        className="workbench-stage"
        ref={stage}
        onPointerMove={(event) => {
          if (!grab.current) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          grab.current.constraint.pointA = {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
          };
          wake.current();
        }}
        onPointerUp={(event) => {
          if (grab.current && engine.current)
            Matter.Composite.remove(
              engine.current.world,
              grab.current.constraint,
            );
          grab.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          wake.current();
        }}
        onPointerCancel={() => {
          if (grab.current && engine.current)
            Matter.Composite.remove(
              engine.current.world,
              grab.current.constraint,
            );
          grab.current = null;
        }}
      >
        <span className="workbench-word" aria-hidden="true">
          Make.
          <br />
          Move.
          <br />
          Repeat.
        </span>
        {projectIds.map((id, i) => (
          <div
            className={`workbench-card poster-${id}`}
            key={id}
            ref={(node) => {
              cards.current[i] = node;
            }}
            tabIndex={0}
            role="group"
            aria-label={`${getProject(id).title}, movable project`}
            aria-describedby="workbench-controls"
            data-physics-project={id}
            onKeyDown={(event) => {
              if (
                event.target !== event.currentTarget ||
                !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                  event.key,
                )
              )
                return;
              event.preventDefault();
              const body = bodies.current[i];
              if (!body || !stage.current) return;
              Matter.Body.setPosition(body, {
                x: Math.max(
                  event.currentTarget.offsetWidth / 2,
                  Math.min(
                    stage.current.clientWidth -
                      event.currentTarget.offsetWidth / 2,
                    body.position.x +
                      (event.key === "ArrowLeft"
                        ? -24
                        : event.key === "ArrowRight"
                          ? 24
                          : 0),
                  ),
                ),
                y: Math.max(
                  event.currentTarget.offsetHeight / 2,
                  Math.min(
                    stage.current.clientHeight -
                      event.currentTarget.offsetHeight / 2,
                    body.position.y +
                      (event.key === "ArrowUp"
                        ? -24
                        : event.key === "ArrowDown"
                          ? 24
                          : 0),
                  ),
                ),
              });
              Matter.Sleeping.set(body, false);
              wake.current();
            }}
            onPointerDown={(event) => {
              if (
                (event.target as Element).closest("a,button") ||
                event.button !== 0 ||
                !engine.current ||
                !stage.current
              )
                return;
              const body = bodies.current[i];
              if (!body) return;
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
              const bounds = stage.current.getBoundingClientRect();
              const point = {
                x: event.clientX - bounds.left,
                y: event.clientY - bounds.top,
              };
              Matter.Sleeping.set(body, false);
              const local = Matter.Vector.sub(point, body.position);
              const constraint = Matter.Constraint.create({
                pointA: point,
                bodyB: body,
                pointB: local,
                stiffness: 0.22,
                damping: 0.16,
                length: 0,
              });
              grab.current = { constraint, body };
              Matter.Composite.add(engine.current.world, constraint);
              stage.current.setPointerCapture(event.pointerId);
              wake.current();
            }}
          >
            <ProjectArtwork id={id} reduced />
            <div className="workbench-card-foot">
              <strong>{names[i]}</strong>
              <ProjectLink
                id={id}
                aria-label={`Open ${getProject(id).title}`}
                onNavigate={(event, project) => {
                  onClose(false);
                  onProjectNavigate(event, project);
                }}
              >
                <Icon name="arrow" />
              </ProjectLink>
            </div>
          </div>
        ))}
      </div>
    </dialog>
  );
}
