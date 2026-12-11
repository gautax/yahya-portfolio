import { createRef, useId, useMemo, useRef } from "react";
import { useInView } from "motion/react";
import { AnimatedBeam } from "../studio/AnimatedBeam.tsx";
import type { ProjectId } from "../data/types.ts";
import { getProject } from "../state/explorer.ts";
import { ProjectArtwork } from "./ProjectArtwork.tsx";

export function ProjectPoster({
  id,
  xray,
  reduced = false,
}: {
  id: ProjectId;
  xray: boolean;
  reduced?: boolean;
}) {
  const project = getProject(id);
  const label = useId();
  const flow = useRef<HTMLDivElement>(null);
  const nodes = useMemo(
    () => Array.from({ length: 4 }, () => createRef<HTMLSpanElement>()),
    [],
  );
  const visible = useInView(flow);
  return (
    <div className={`project-poster poster-${id}${xray ? " is-xray" : ""}`}>
      <div className="poster-surface" aria-hidden={xray}>
        <ProjectArtwork id={id} reduced={reduced} />
      </div>
      <div
        className="poster-system"
        aria-hidden={!xray}
        aria-labelledby={label}
      >
        <span className="system-label" id={label}>
          Inside the system
        </span>
        <div className="poster-flow" ref={flow}>
          {xray &&
            nodes
              .slice(0, 3)
              .map((node, i) => (
                <AnimatedBeam
                  key={i}
                  containerRef={flow}
                  fromRef={node}
                  toRef={nodes[i + 1]!}
                  curvature={i === 1 ? -38 : 24}
                  paused={!visible || reduced}
                  delay={i * 0.25}
                />
              ))}
          {project.flow.map((stage, i) => (
            <div key={stage} className="poster-stage">
              <span className="stage-point" ref={nodes[i]} aria-hidden="true" />
              <span>{stage}</span>
            </div>
          ))}
        </div>
        <div className="poster-stack">
          {project.stack.slice(0, 4).map(([tool]) => (
            <span key={tool}>{tool}</span>
          ))}
        </div>
        <span className="system-foot">Source-derived architecture</span>
      </div>
    </div>
  );
}
