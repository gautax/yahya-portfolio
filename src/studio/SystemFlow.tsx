import { createRef, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import type { Project } from "../data/types.ts";
import { Icon } from "../components/Icon.tsx";
import { AnimatedBeam } from "./AnimatedBeam.tsx";

export function SystemFlow({
  project,
  tool = 0,
  reduced = false,
  paused = false,
}: {
  project: Project;
  tool?: number;
  reduced?: boolean;
  paused?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const nodes = useMemo(
    () => Array.from({ length: 4 }, () => createRef<HTMLDivElement>()),
    [],
  );
  const visible = useInView(host, { amount: 0.1 });
  const [localPaused, setLocalPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const stopped = paused || localPaused || reduced || hidden || !visible;
  const active = project.stages[tool] ?? [];
  return (
    <div className="system-flow">
      <div className="flow-top">
        <span>Connected architecture</span>
        <button
          type="button"
          className="icon-button"
          aria-label={localPaused ? "Resume connections" : "Pause connections"}
          title={localPaused ? "Resume connections" : "Pause connections"}
          onClick={() => setLocalPaused(!localPaused)}
          disabled={reduced}
        >
          <Icon name={localPaused || reduced ? "play" : "pause"} />
        </button>
      </div>
      <div className="flow-network" ref={host}>
        {nodes.slice(0, 3).map((node, i) => (
          <AnimatedBeam
            key={i}
            containerRef={host}
            fromRef={node}
            toRef={nodes[i + 1]!}
            curvature={i === 1 ? -60 : 75}
            paused={stopped}
            delay={i * 0.3}
          />
        ))}
        <ol aria-label="Workflow stages">
          {project.flow.map((label, i) => (
            <li
              key={label}
              className={`flow-station station-${i}${active.some((index) => index === i) ? " active" : ""}`}
              data-flow-stage={i}
            >
              <div className="flow-bubble" ref={nodes[i]}>
                <span>{i + 1}</span>
              </div>
              <strong>{label}</strong>
            </li>
          ))}
        </ol>
      </div>
      <div className="flow-context">
        <Icon name="check" />
        <span>
          {project.stack[tool]?.[0]} connects{" "}
          {active.length === 4
            ? "the complete workflow"
            : active.map((i) => project.flow[i]?.toLowerCase()).join(" + ")}
          .
        </span>
      </div>
    </div>
  );
}
