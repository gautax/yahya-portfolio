import type { Dispatch } from "react";
import { Icon } from "../components/Icon.tsx";
import {
  ProjectLink,
  type ProjectNavigate,
} from "../components/ProjectLink.tsx";
import { projectIds, type ProjectFilter } from "../data/types.ts";
import {
  getProject,
  visibleProjectIds,
  type ExplorerState,
  type ExplorerAction,
} from "../state/explorer.ts";
import { InlineCase, SourceLinks } from "../studio/Work.tsx";
import { ProjectPoster } from "./ProjectPoster.tsx";
import { Perspective } from "./Hero.tsx";

const headings = {
  outreach: "The next opportunity.",
  weather: "Tomorrow, a little clearer.",
  symptom: "Context changes everything.",
  agents: "Better together.",
  prescription: "From image to information.",
  rag: "Find the right way in.",
};
const filters: readonly [ProjectFilter, string][] = [
  ["all", "All work"],
  ["automation", "Automation"],
  ["ml", "ML"],
  ["genai", "GenAI"],
  ["cloud", "Cloud"],
];

export function Work({
  state,
  dispatch,
  reduced,
  xray,
  onXray,
  onProjectNavigate,
}: {
  state: ExplorerState;
  dispatch: Dispatch<ExplorerAction>;
  reduced: boolean;
  xray: boolean;
  onXray: () => void;
  onProjectNavigate: ProjectNavigate;
}) {
  const visible = visibleProjectIds(state.filter);
  return (
    <section id="projects" className="field-work wrap">
      <div className="work-heading">
        <h2 tabIndex={-1}>
          Less hypothetical.
          <br />
          <span>More built.</span>
        </h2>
        <p>
          From research questions to working prototypes.
          <br />A few things I've put into the world.
        </p>
      </div>
      <div className="work-tools enhanced-only">
        <div className="work-filter" role="group" aria-label="Filter projects">
          {filters.map(([key, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={state.filter === key}
              onClick={() => dispatch({ type: "filter", filter: key })}
            >
              {name}
            </button>
          ))}
        </div>
        <Perspective xray={xray} onToggle={onXray} />
      </div>
      <div
        className={`project-gallery${state.filter !== "all" ? " is-filtered" : ""}`}
      >
        {projectIds.map((id) => {
          const project = getProject(id);
          return (
            <article
              id={`case-${id}`}
              className={`gallery-project gallery-${id}`}
              key={id}
              hidden={!visible.includes(id)}
            >
              <ProjectLink
                id={id}
                onNavigate={onProjectNavigate}
                className="gallery-artwork"
              >
                <ProjectPoster id={id} xray={xray} reduced={reduced} />
                <span className="sr-only">Explore {project.title}</span>
              </ProjectLink>
              <div className="gallery-copy">
                <p className="project-type">{project.category}</p>
                <ProjectLink
                  id={id}
                  onNavigate={onProjectNavigate}
                  className="gallery-title-link"
                >
                  <h3>{headings[id]}</h3>
                  <span>
                    <Icon name="arrow" />
                  </span>
                </ProjectLink>
                <p className="gallery-project-name">{project.title}</p>
                <p className="gallery-description">{project.description}</p>
                <div className="gallery-stack">
                  {project.stack.slice(0, 3).map(([tool]) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>
                <SourceLinks project={project} />
              </div>
              <InlineCase id={id} />
            </article>
          );
        })}
      </div>
      <p className="sr-only" role="status">
        {visible.length} projects shown.
      </p>
    </section>
  );
}
