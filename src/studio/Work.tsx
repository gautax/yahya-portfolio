import { useEffect, useRef, useState, type Dispatch } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Icon } from "../components/Icon.tsx";
import {
  ProjectLink,
  type ProjectNavigate,
} from "../components/ProjectLink.tsx";
import {
  ProjectPreview,
  previewSource,
} from "../components/ProjectPreview.tsx";
import { PreviewDialog } from "../components/PreviewDialog.tsx";
import { caseNotes, projectDecisions } from "../data/case-notes.ts";
import {
  projectIds,
  type Project,
  type ProjectFilter,
  type ProjectId,
} from "../data/types.ts";
import {
  getProject,
  visibleProjectIds,
  type ExplorerAction,
  type ExplorerState,
} from "../state/explorer.ts";
import { assetUrl } from "../lib/urls.ts";
import { SystemFlow } from "./SystemFlow.tsx";

export function SourceLinks({ project }: { project: Project }) {
  return (
    <div className="source-links">
      {project.links.map(([label, href, kind]) => (
        <a key={href} href={href} target="_blank" rel="noreferrer">
          {kind === "github" ? (
            <Icon name="github" />
          ) : kind === "video" ? (
            <Icon name="play" />
          ) : null}
          {label}
          <Icon name="arrow" />
        </a>
      ))}
    </div>
  );
}

export function InlineCase({ id }: { id: ProjectId }) {
  const project = getProject(id);
  return (
    <details className="case-fallback">
      <summary>Read the technical study</summary>
      <p>{project.description}</p>
      <p>{projectDecisions[id]}</p>
      {caseNotes[id].map(([title, text]) => (
        <div key={title}>
          <h4>{title}</h4>
          <p>{text}</p>
        </div>
      ))}
      <dl>
        {project.stack.map(([tool, text]) => (
          <div key={tool}>
            <dt>{tool}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <SourceLinks project={project} />
    </details>
  );
}

function OutreachArtifact({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [9, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);
  return (
    <div className="outreach-artifact" ref={ref}>
      <div className="artifact-path">
        <span>Discover</span>
        <i />
        <span>Qualify</span>
        <i />
        <span>Research</span>
        <i />
        <span>Review</span>
      </div>
      <motion.div
        className="artifact-window"
        style={{ rotateX: reduced ? 0 : rotate, y: reduced ? 0 : y }}
      >
        <div className="window-chrome">
          <div>
            <i />
            <i />
            <i />
          </div>
          <span>Company qualification / n8n</span>
          <Icon name="check" />
        </div>
        <img
          src={assetUrl("outreach-workflow.webp")}
          alt="Actual n8n company qualification workflow, including website scanning and career page routing"
          width="1309"
          height="466"
          loading="lazy"
        />
        <div className="artifact-status">
          <span>
            <i /> Evidence-grounded workflow
          </span>
          <span>
            Human review before send <Icon name="check" />
          </span>
        </div>
      </motion.div>
      <div className="artifact-caption">
        <span>12 workflow exports</span>
        <span>5 dashboard views</span>
        <span>Approval, by design.</span>
      </div>
    </div>
  );
}

const menuDescriptions: Record<ProjectId, string> = {
  outreach: "Human-guided automation",
  weather: "Time-series research",
  symptom: "Graph + vector retrieval",
  agents: "Multi-agent orchestration",
  prescription: "Cloud OCR + translation",
  rag: "Document routing study",
};
const briefTitles: Record<ProjectId, string> = {
  outreach: "Job outreach",
  weather: "Weather forecasting",
  symptom: "Knowledge, connected.",
  agents: "Specialists, in sync.",
  prescription: "Beyond the handwriting.",
  rag: "The right route to an answer.",
};

export function Work({
  state,
  dispatch,
  enhanced,
  reduced,
  onProjectNavigate,
}: {
  state: ExplorerState;
  dispatch: Dispatch<ExplorerAction>;
  enhanced: boolean;
  reduced: boolean;
  onProjectNavigate: ProjectNavigate;
}) {
  const [hovered, setHovered] = useState<ProjectId | null>(null);
  const visible = visibleProjectIds(state.filter);
  const filters: readonly [ProjectFilter, string][] = [
    ["all", "All work"],
    ["automation", "Automation"],
    ["ml", "ML"],
    ["genai", "GenAI"],
    ["cloud", "Cloud"],
  ];
  const outreach = getProject("outreach"),
    weather = getProject("weather");
  return (
    <section id="projects" className="work-section">
      <div className="work-intro wrap">
        <div>
          <h2 tabIndex={-1}>
            Research into reality.
            <br />
            <em>One system at a time.</em>
          </h2>
          <p>
            A selection of prototypes, research and applications.
            <br />
            The thinking is as important as the technology.
          </p>
        </div>
        <div
          className="work-filter enhanced-only"
          role="group"
          aria-label="Filter projects"
        >
          {filters.map(([filter, label]) => (
            <button
              type="button"
              key={filter}
              aria-pressed={state.filter === filter}
              onClick={() => dispatch({ type: "filter", filter })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <article
        id="case-outreach"
        className="featured-project outreach-project"
        hidden={!visible.includes("outreach")}
      >
        <div className="wrap">
          <div className="feature-copy">
            <div>
              <p className="project-type">
                Intelligent automation / Personal prototype
              </p>
              <h3>
                Outreach,
                <br />
                <em>with intention.</em>
              </h3>
              <p>{outreach.description}</p>
            </div>
            <div className="feature-actions">
              <ProjectLink
                id="outreach"
                onNavigate={onProjectNavigate}
                className="button button-primary case-trigger enhanced-only"
              >
                Explore the system <Icon name="arrow" />
              </ProjectLink>
              <a
                className="text-link"
                href={outreach.links[1]![1]}
                target="_blank"
                rel="noreferrer"
              >
                Watch the demo <Icon name="play" />
              </a>
            </div>
          </div>
          <OutreachArtifact reduced={reduced} />
          <div className="feature-foot">
            <span>{outreach.title}</span>
            <a href={outreach.links[0]![1]} target="_blank" rel="noreferrer">
              View source <Icon name="github" />
            </a>
          </div>
          <InlineCase id="outreach" />
        </div>
      </article>
      <article
        id="case-weather"
        className="featured-project weather-project"
        hidden={!visible.includes("weather")}
      >
        <div className="wrap weather-layout">
          <div className="weather-copy">
            <p className="project-type">
              Machine learning / Time-series research
            </p>
            <h3>
              A little further
              <br />
              <em>into tomorrow.</em>
            </h3>
            <p>{weather.description}</p>
            <div className="weather-evidence">
              <div>
                <strong>
                  24<span>h</span>
                </strong>
                <span>Forecast horizon</span>
              </div>
              <div>
                <strong>42</strong>
                <span>Model inputs</span>
              </div>
            </div>
            <ProjectLink
              id="weather"
              onNavigate={onProjectNavigate}
              className="button button-light case-trigger enhanced-only"
            >
              Explore the research <Icon name="arrow" />
            </ProjectLink>
            <SourceLinks project={weather} />
            <InlineCase id="weather" />
          </div>
          <div className="weather-artifact">
            <div className="forecast-top">
              <span>24-Hour Weather Forecasting</span>
              <span className="sample-badge">Repository sample</span>
            </div>
            <ProjectPreview
              instanceId="weather-feature"
              project={weather}
              toolIndex={state.selectedTools.weather ?? 0}
              hour={state.hour}
              onHourChange={(hour) => dispatch({ type: "forecast", hour })}
            />
            <span className="forecast-bottom">
              Published model output. Not live weather.
            </span>
          </div>
        </div>
      </article>
      <div className="more-work wrap">
        <div className="more-work-title">
          <h3>Other explorations.</h3>
          <p>
            Different questions.
            <br />
            The same curiosity.
          </p>
        </div>
        <div className="flowing-projects" onMouseLeave={() => setHovered(null)}>
          {projectIds
            .filter((id) => !["outreach", "weather"].includes(id))
            .map((id) => {
              const project = getProject(id);
              return (
                <article
                  className={`flowing-project${hovered === id ? " is-hovered" : ""}`}
                  key={id}
                  hidden={!visible.includes(id)}
                  onMouseEnter={() => setHovered(id)}
                  onFocus={() => setHovered(id)}
                >
                  <ProjectLink
                    id={id}
                    onNavigate={onProjectNavigate}
                    className="flowing-link"
                  >
                    <span className="flowing-heading">
                      <span className="project-type">
                        {menuDescriptions[id]}
                      </span>
                      <strong>{briefTitles[id]}</strong>
                      <span className="original-project-title">
                        {project.title}
                      </span>
                    </span>
                    <span className={`mini-art mini-${id}`} aria-hidden="true">
                      {id === "prescription" ? (
                        <>
                          <i />
                          <i />
                          <i />
                        </>
                      ) : id === "agents" ? (
                        <>
                          <i />
                          <i />
                          <i />
                          <i />
                        </>
                      ) : (
                        <>
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </>
                      )}
                    </span>
                    <span className="flowing-arrow">
                      <Icon name="arrow" />
                    </span>
                  </ProjectLink>
                  <SourceLinks project={project} />
                  <InlineCase id={id} />
                </article>
              );
            })}
        </div>
      </div>
      <p className="sr-only" role="status">
        {visible.length} projects shown.
      </p>
    </section>
  );
}

export function CaseStudy({
  open,
  state,
  dispatch,
  reduced,
  onClose,
  onNext,
}: {
  open: boolean;
  state: ExplorerState;
  dispatch: Dispatch<ExplorerAction>;
  reduced: boolean;
  onClose: () => void;
  onNext: (id: ProjectId) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [preview, setPreview] = useState(false);
  const project = getProject(state.projectId);
  const tool = state.selectedTools[state.projectId] ?? 0;
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      node.showModal();
      closeButton.current?.focus();
    }
    if (!open && node.open) node.close();
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);
  useEffect(() => {
    setPreview(false);
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [state.projectId]);
  const next =
    projectIds[(projectIds.indexOf(state.projectId) + 1) % projectIds.length]!;
  return (
    <>
      <dialog
        id="case-study"
        ref={dialog}
        aria-labelledby="project-title"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <div className="case-nav">
          <span>Yahya Menkari / Selected work</span>
          <button
            className="icon-button"
            type="button"
            ref={closeButton}
            onClick={onClose}
            aria-label="Close case study"
            title="Close case study"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="case-body" key={state.projectId}>
          <div className="case-intro">
            <p className="project-type">{project.category}</p>
            <h2 id="project-title" tabIndex={-1}>
              {project.title}
            </h2>
            <p className="case-description">{project.description}</p>
            <SourceLinks project={project} />
          </div>
          <div className="case-evidence">
            {project.evidence.map(([value, label]) => (
              <div key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
            <p>
              <strong>The decision</strong>
              {projectDecisions[state.projectId]}
            </p>
          </div>
          <div className="case-visual">
            <div className="case-visual-label">
              <span>{project.preview.label}</span>
              {["image", "forecast"].includes(project.preview.kind) ? (
                <button
                  className="icon-button"
                  type="button"
                  aria-label="Expand project preview"
                  title="Expand project preview"
                  onClick={() => setPreview(true)}
                >
                  <Icon name="arrow" />
                </button>
              ) : null}
            </div>
            {["image", "forecast"].includes(project.preview.kind) ? (
              <ProjectPreview
                instanceId="case-preview"
                project={project}
                toolIndex={tool}
                hour={state.hour}
                onHourChange={(hour) => dispatch({ type: "forecast", hour })}
                enhanced={false}
              />
            ) : (
              <SystemFlow project={project} tool={tool} reduced={reduced} />
            )}
            <a
              href={previewSource(project.preview.source)}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              Inspect the source <Icon name="arrow" />
            </a>
          </div>
          <section className="case-stack">
            <h3>
              The stack, <em>with a purpose.</em>
            </h3>
            <div
              className="stack-tools"
              role="group"
              aria-label="Project technologies"
            >
              {project.stack.map(([name], i) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={tool === i}
                  aria-controls="stack-detail"
                  onClick={() => dispatch({ type: "select-tool", index: i })}
                >
                  {name}
                </button>
              ))}
            </div>
            <div id="stack-detail" aria-live="polite" aria-atomic="true">
              <strong>{project.stack[tool]?.[0]}</strong>
              <p>{project.stack[tool]?.[1]}</p>
            </div>
            {["image", "forecast"].includes(project.preview.kind) && (
              <SystemFlow project={project} tool={tool} reduced={reduced} />
            )}
          </section>
          <section className="case-notes">
            <h3>Under the surface.</h3>
            {caseNotes[state.projectId].map(([title, text]) => (
              <div key={title}>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </section>
          <button
            className="next-case"
            type="button"
            onClick={() => onNext(next)}
          >
            <span>Next exploration</span>
            <strong>{getProject(next).title}</strong>
            <Icon name="arrow" />
          </button>
        </div>
      </dialog>
      <PreviewDialog
        project={project}
        toolIndex={tool}
        hour={state.hour}
        onHourChange={(hour) => dispatch({ type: "forecast", hour })}
        open={preview}
        onClose={() => {
          setPreview(false);
          dialog.current
            ?.querySelector<HTMLButtonElement>(
              '[aria-label="Expand project preview"]',
            )
            ?.focus();
        }}
      />
    </>
  );
}
