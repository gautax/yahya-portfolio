import { useEffect, useRef, useState } from "react";
import type Matter from "matter-js";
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
  enhanced,
  reduced,
  paused,
  inactive,
  onPausedChange,
  onProjectNavigate,
}: {
  enhanced: boolean;
  reduced: boolean;
  paused: boolean;
  inactive: boolean;
  onPausedChange: (value: boolean) => void;
  onProjectNavigate: ProjectNavigate;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const api = useRef<typeof Matter | null>(null);
  const engine = useRef<Matter.Engine | null>(null);
  const bodies = useRef<Matter.Body[]>([]);
  const grab = useRef<{
    constraint: Matter.Constraint;
    body: Matter.Body;
    pointer: number;
  } | null>(null);
  const reset = useRef<() => void>(() => {});
  const wake = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const settings = useRef({ paused, reduced, inactive });
  useEffect(() => {
    settings.current = { paused, reduced, inactive };
    if (paused || inactive)
      bodies.current.forEach((body) => {
        api.current?.Body.setVelocity(body, { x: 0, y: 0 });
        api.current?.Body.setAngularVelocity(body, 0);
      });
    wake.current();
  }, [paused, reduced, inactive]);
  useEffect(() => {
    const host = stage.current;
    if (!enhanced || !host) return;
    let disposed = false;
    let cleanup = () => {};
    // The HTML cards work without the engine; only the optional physics is lazy.
    void import("matter-js")
      .then(({ default: M }) => {
        if (disposed) return;
        api.current = M;
        const world = M.Engine.create({ enableSleeping: true });
        world.gravity.y = 0;
        engine.current = world;
        let frame = 0,
          previous = 0,
          visible = false;
        let homes: { x: number; y: number }[] = [];
        const paint = () => {
          bodies.current.forEach((body, i) => {
            const node = cards.current[i];
            const home = homes[i];
            if (node && home)
              node.style.transform = `translate3d(${body.position.x - home.x}px,${body.position.y - home.y}px,0) rotate(${body.angle}rad)`;
          });
        };
        const stopGrab = () => {
          const current = grab.current;
          if (!current) return;
          M.Composite.remove(world.world, current.constraint);
          if (host.hasPointerCapture(current.pointer))
            host.releasePointerCapture(current.pointer);
          grab.current = null;
        };
        const tick = (now: number) => {
          frame = 0;
          if (
            disposed ||
            document.hidden ||
            !visible ||
            settings.current.inactive
          ) {
            host.dataset.physicsState = "suspended";
            return;
          }
          if (now - previous < 1000 / 60) {
            frame = requestAnimationFrame(tick);
            return;
          }
          previous = now;
          const stopped = settings.current.paused;
          if (!stopped || grab.current) M.Engine.update(world, 1000 / 60);
          paint();
          const moving =
            !!grab.current ||
            (!stopped && bodies.current.some((body) => !body.isSleeping));
          host.dataset.physicsState = stopped
            ? "paused"
            : moving
              ? "active"
              : "sleeping";
          if (moving) frame = requestAnimationFrame(tick);
        };
        const request = () => {
          if (disposed) return;
          if (document.hidden || !visible || settings.current.inactive) {
            cancelAnimationFrame(frame);
            frame = 0;
            stopGrab();
            host.dataset.physicsState = "suspended";
          } else if (!frame) frame = requestAnimationFrame(tick);
        };
        wake.current = request;
        const arrange = () => {
          stopGrab();
          M.Composite.clear(world.world, false);
          M.Engine.clear(world);
          const width = host.clientWidth,
            height = host.clientHeight;
          const columns = width < 640 ? 2 : 3;
          const rows = Math.ceil(projectIds.length / columns);
          const tileWidth = Math.min(
            columns === 2 ? 210 : 260,
            (width - (columns + 1) * 18) / columns,
          );
          const tileHeight = tileWidth / 1.3 + 44;
          homes = [];
          bodies.current = projectIds.map((_, i) => {
            const x = width * (((i % columns) + 0.5) / columns);
            const y = height * ((Math.floor(i / columns) + 0.5) / rows);
            homes.push({ x, y });
            const body = M.Bodies.rectangle(x, y, tileWidth, tileHeight, {
              restitution: 0.4,
              friction: 0.4,
              frictionAir: 0.05,
              angle: settings.current.reduced ? 0 : i % 2 ? 0.035 : -0.035,
              sleepThreshold: 80,
              chamfer: { radius: 6 },
            });
            // Gentle home anchors keep all six projects legible after playing.
            const home = M.Constraint.create({
              pointA: { x, y },
              bodyB: body,
              length: 0,
              stiffness: 0.002,
              damping: 0.12,
            });
            M.Composite.add(world.world, home);
            if (!settings.current.paused)
              M.Body.setVelocity(body, { x: i % 2 ? 0.4 : -0.4, y: 0.25 });
            return body;
          });
          M.Composite.add(world.world, [
            ...bodies.current,
            M.Bodies.rectangle(width / 2, height + 50, width + 200, 100, {
              isStatic: true,
            }),
            M.Bodies.rectangle(width / 2, -50, width + 200, 100, {
              isStatic: true,
            }),
            M.Bodies.rectangle(-50, height / 2, 100, height + 200, {
              isStatic: true,
            }),
            M.Bodies.rectangle(width + 50, height / 2, 100, height + 200, {
              isStatic: true,
            }),
          ]);
          host.dataset.physicsReady = "true";
          paint();
          request();
        };
        reset.current = arrange;
        const resize = new ResizeObserver(arrange);
        resize.observe(host);
        const intersection = new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          request();
        });
        intersection.observe(host);
        document.addEventListener("visibilitychange", request);
        arrange();
        setReady(true);
        cleanup = () => {
          cancelAnimationFrame(frame);
          stopGrab();
          resize.disconnect();
          intersection.disconnect();
          document.removeEventListener("visibilitychange", request);
          M.Composite.clear(world.world, false);
          M.Engine.clear(world);
          delete host.dataset.physicsReady;
          delete host.dataset.physicsState;
          engine.current = null;
          api.current = null;
          bodies.current = [];
          wake.current = () => {};
          reset.current = () => {};
        };
      })
      .catch(() => {
        // Static project links remain usable if the optional chunk cannot load.
      });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [enhanced]);
  const release = () => {
    if (grab.current && engine.current && api.current) {
      const pointer = grab.current.pointer;
      api.current.Composite.remove(
        engine.current.world,
        grab.current.constraint,
      );
      grab.current = null;
      if (stage.current?.hasPointerCapture(pointer))
        stage.current.releasePointerCapture(pointer);
      wake.current();
    }
  };
  return (
    <div className="inline-workbench">
      <div className="workbench-toolbar wrap">
        <p id="workbench-title">Selected experiments, real-world questions.</p>
        <div className="workbench-actions enhanced-only">
          <button
            className="icon-button"
            type="button"
            disabled={!ready}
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
            disabled={!ready}
            title={paused ? "Resume motion" : "Pause motion"}
            aria-label={paused ? "Resume motion" : "Pause motion"}
            onClick={() => {
              if (paused)
                bodies.current.forEach((body, i) => {
                  api.current?.Sleeping.set(body, false);
                  api.current?.Body.setVelocity(body, {
                    x: i % 2 ? 0.4 : -0.4,
                    y: 0.25,
                  });
                });
              onPausedChange(!paused);
            }}
          >
            <Icon name={paused ? "play" : "pause"} />
          </button>
        </div>
      </div>
      <p className="sr-only" id="workbench-controls">
        Drag with a mouse, or use each card's move handle on touchscreens. Focus
        a card or its handle and use arrow keys to move it.
      </p>
      <div
        id="workbench"
        className="workbench-stage"
        ref={stage}
        role="group"
        aria-labelledby="workbench-title"
        onPointerMove={(event) => {
          if (!grab.current || event.pointerId !== grab.current.pointer) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          grab.current.constraint.pointA = {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
          };
          wake.current();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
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
                (event.target !== event.currentTarget &&
                  !(event.target as Element).closest(".card-grip")) ||
                !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                  event.key,
                )
              )
                return;
              const M = api.current,
                body = bodies.current[i],
                host = stage.current;
              if (!M || !body || !host) return;
              event.preventDefault();
              const halfW = event.currentTarget.offsetWidth / 2,
                halfH = event.currentTarget.offsetHeight / 2;
              M.Body.setPosition(body, {
                x: Math.max(
                  halfW,
                  Math.min(
                    host.clientWidth - halfW,
                    body.position.x +
                      (event.key === "ArrowLeft"
                        ? -24
                        : event.key === "ArrowRight"
                          ? 24
                          : 0),
                  ),
                ),
                y: Math.max(
                  halfH,
                  Math.min(
                    host.clientHeight - halfH,
                    body.position.y +
                      (event.key === "ArrowUp"
                        ? -24
                        : event.key === "ArrowDown"
                          ? 24
                          : 0),
                  ),
                ),
              });
              M.Sleeping.set(body, false);
              wake.current();
            }}
            onPointerDown={(event) => {
              const target = event.target as Element;
              const handle = target.closest(".card-grip");
              const M = api.current,
                body = bodies.current[i],
                host = stage.current;
              if (
                event.button !== 0 ||
                !M ||
                !body ||
                !engine.current ||
                !host ||
                target.closest("a") ||
                (event.pointerType !== "mouse" && !handle) ||
                grab.current
              )
                return;
              event.preventDefault();
              ((handle as HTMLElement | null) ?? event.currentTarget).focus({
                preventScroll: true,
              });
              const bounds = host.getBoundingClientRect();
              const point = {
                x: event.clientX - bounds.left,
                y: event.clientY - bounds.top,
              };
              M.Sleeping.set(body, false);
              const constraint = M.Constraint.create({
                pointA: point,
                bodyB: body,
                pointB: M.Vector.sub(point, body.position),
                stiffness: 0.22,
                damping: 0.16,
                length: 0,
              });
              grab.current = { constraint, body, pointer: event.pointerId };
              M.Composite.add(engine.current.world, constraint);
              host.setPointerCapture(event.pointerId);
              wake.current();
            }}
          >
            <ProjectArtwork id={id} reduced />
            <div className="workbench-card-foot">
              <button
                className="card-grip enhanced-only"
                type="button"
                disabled={!ready}
                title={`Move ${names[i]}`}
                aria-label={`Move ${names[i]}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <circle cx="9" cy="6" r="1.5" />
                  <circle cx="15" cy="6" r="1.5" />
                  <circle cx="9" cy="12" r="1.5" />
                  <circle cx="15" cy="12" r="1.5" />
                  <circle cx="9" cy="18" r="1.5" />
                  <circle cx="15" cy="18" r="1.5" />
                </svg>
              </button>
              <strong>{names[i]}</strong>
              <ProjectLink
                id={id}
                aria-label={`Open ${getProject(id).title}`}
                onNavigate={onProjectNavigate}
              >
                <Icon name="arrow" />
              </ProjectLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
