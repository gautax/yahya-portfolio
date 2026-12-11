import type { CSSProperties, ReactNode } from "react";
import { projects, sampleForecast } from "../data/projects.ts";
import type { ProjectId } from "../data/types.ts";
import { useMediaQuery } from "../hooks/useMediaQuery.ts";
import { assetUrl } from "../lib/urls.ts";

export interface ProjectArtworkProps {
  id: ProjectId;
  reduced?: boolean;
}

const WIDTH = 520;
const HEIGHT = 400;
const ink = "var(--art-ink, currentColor)";
const accent = "var(--art-accent, currentColor)";
const paper = "var(--art-paper, #fff)";
const onAccent = "var(--art-on-accent, #fff)";

// One coordinate system keeps HTML labels aligned with the SVG at every width.
function Label({
  x,
  y,
  w,
  size = 14,
  weight = 500,
  align = "left",
  inverse = false,
  className = "",
  children,
}: {
  x: number;
  y: number;
  w: number;
  size?: number;
  weight?: number;
  align?: CSSProperties["textAlign"];
  inverse?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`art-label ${className}`.trim()}
      style={{
        position: "absolute",
        left: `${(x / WIDTH) * 100}%`,
        top: `${(y / HEIGHT) * 100}%`,
        width: `${(w / WIDTH) * 100}%`,
        fontSize: `${(size / WIDTH) * 100}cqw`,
        fontWeight: weight,
        lineHeight: className.includes("art-number")
          ? 0.88
          : className.includes("art-display")
            ? 0.94
            : 1.2,
        letterSpacing: 0,
        textAlign: align,
        color: inverse ? onAccent : ink,
      }}
    >
      {children}
    </span>
  );
}

function Graphic({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      className={`art-svg ${className}`.trim()}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      fill="none"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {children}
    </svg>
  );
}

function Arrowhead({
  x,
  y,
  down = false,
}: {
  x: number;
  y: number;
  down?: boolean;
}) {
  return (
    <path
      d="m-6-4 6 4-6 4"
      transform={`translate(${x} ${y})${down ? " rotate(90)" : ""}`}
      stroke={ink}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function OutreachArtwork() {
  const project = projects.outreach;
  return (
    <>
      <Label
        x={24}
        y={14}
        w={472}
        size={46}
        weight={700}
        className="art-display"
      >
        Opportunity,
        <br />
        engineered.
      </Label>
      <Label x={24} y={111} w={296} size={12} weight={700}>
        {project.evidence[0][0]} workflows / {project.evidence[1].join(" ")}
      </Label>
      <Label x={320} y={112} w={176} size={12} align="right">
        Repository capture
      </Label>
      <div
        className="art-workflow-crop art-motion-image"
        style={{
          position: "absolute",
          left: "4.6154%",
          top: "33.5%",
          width: "90.7692%",
          height: "48%",
          overflow: "hidden",
        }}
      >
        <img
          className="art-workflow-image"
          src={assetUrl("outreach-workflow.webp")}
          alt=""
          width={1309}
          height={466}
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{
            position: "absolute",
            width: "150%",
            maxWidth: "none",
            height: "auto",
            left: "-25%",
            top: "-13%",
            display: "block",
          }}
        />
      </div>
      <Graphic className="art-workflow-rail">
        <path d="M80 340H443" stroke={ink} strokeWidth="1" />
        {project.flow.map((stage, index) => (
          <circle
            key={stage}
            cx={80 + index * 121}
            cy="340"
            r="3.5"
            fill={accent}
          />
        ))}
      </Graphic>
      {project.flow.map((stage, index) => (
        <Label
          key={stage}
          x={24 + index * 121}
          y={352}
          w={111}
          size={12}
          weight={700}
          align="center"
        >
          {stage}
        </Label>
      ))}
      <Label x={24} y={380} w={472} size={12}>
        Human approval before every send
      </Label>
    </>
  );
}

const forecastPlot = {
  left: 54,
  right: 484,
  top: 182,
  bottom: 326,
  min: 12,
  max: 28,
};
const forecastX = (index: number) =>
  forecastPlot.left +
  (index / (sampleForecast.length - 1)) *
    (forecastPlot.right - forecastPlot.left);
const forecastY = (temperature: number) =>
  forecastPlot.bottom -
  ((temperature - forecastPlot.min) / (forecastPlot.max - forecastPlot.min)) *
    (forecastPlot.bottom - forecastPlot.top);
const forecastPolyline = sampleForecast
  .map((value, index) => `${forecastX(index)},${forecastY(value)}`)
  .join(" ");
const forecastArea = `M${forecastPlot.left},${forecastPlot.bottom} L${forecastPolyline.split(" ").join(" L")} L${forecastPlot.right},${forecastPlot.bottom} Z`;

function WeatherArtwork() {
  return (
    <>
      <Label
        x={20}
        y={12}
        w={255}
        size={158}
        weight={800}
        className="art-number"
      >
        {sampleForecast.length}
      </Label>
      <Label x={288} y={32} w={208} size={24} weight={800}>
        HOURS
      </Label>
      <Label x={290} y={72} w={206} size={19} weight={700}>
        XGBoost
      </Label>
      <Label x={290} y={104} w={206} size={14}>
        {projects.weather.evidence[0][0]} input features
      </Label>
      <Label x={54} y={153} w={360} size={13} weight={600}>
        Temperature / Celsius
      </Label>
      <Graphic className="art-forecast">
        {[12, 16, 20, 24, 28].map((temperature) => (
          <path
            key={temperature}
            d={`M54 ${forecastY(temperature)}H484`}
            stroke={ink}
            strokeOpacity={temperature === 12 ? 0.55 : 0.15}
            strokeWidth="1"
          />
        ))}
        {[0, 5, 11, 17, 23].map((index) => (
          <path
            key={index}
            d={`M${forecastX(index)} 182V332`}
            stroke={ink}
            strokeOpacity=".12"
            strokeWidth="1"
          />
        ))}
        <path d="M54 178V326H490" stroke={ink} strokeWidth="1.2" />
        <path d={forecastArea} fill={accent} fillOpacity=".12" />
        <polyline
          className="art-motion-trace art-forecast-line"
          points={forecastPolyline}
          pathLength="1"
          stroke={accent}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {sampleForecast.map((temperature, index) => (
          <circle
            key={index}
            className="art-forecast-point"
            cx={forecastX(index)}
            cy={forecastY(temperature)}
            r="2.7"
            fill={paper}
            stroke={accent}
            strokeWidth="1.7"
          />
        ))}
      </Graphic>
      {[12, 16, 20, 24, 28].map((temperature) => (
        <Label
          key={temperature}
          x={13}
          y={forecastY(temperature) - 7}
          w={29}
          size={12}
          align="right"
        >
          {temperature}
        </Label>
      ))}
      {[0, 5, 11, 17, 23].map((index) => (
        <Label
          key={index}
          x={forecastX(index) - 19}
          y={339}
          w={38}
          size={12}
          align="center"
        >
          t+{index + 1}
        </Label>
      ))}
      <Label x={24} y={378} w={472} size={12} weight={600}>
        Repository sample / not live output
      </Label>
    </>
  );
}

const graphNodes = [
  [38, 166],
  [83, 132],
  [130, 156],
  [64, 208],
  [120, 216],
  [158, 190],
] as const;
const graphEdges = [
  [0, 1],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 4],
  [2, 5],
  [3, 4],
  [4, 5],
] as const;

function SymptomArtwork() {
  return (
    <>
      <Label
        x={24}
        y={13}
        w={472}
        size={46}
        weight={700}
        className="art-display"
      >
        Knowledge,
        <br />
        connected.
      </Label>
      <Label x={24} y={112} w={472} size={11}>
        Graph relationships. Vector matches. Source literature.
      </Label>
      <Graphic className="art-retrieval-sources">
        <g className="art-motion-network" stroke={ink} strokeWidth="1.7">
          {graphEdges.map(([from, to]) => (
            <line
              key={`${from}-${to}`}
              x1={graphNodes[from][0]}
              y1={graphNodes[from][1]}
              x2={graphNodes[to][0]}
              y2={graphNodes[to][1]}
            />
          ))}
          {graphNodes.map(([x, y], index) => (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={index === 1 ? 10 : 7}
              fill={index === 1 ? accent : paper}
            />
          ))}
        </g>
        <g className="art-vector-glyph" stroke={ink} strokeWidth="1.2">
          <path d="M214 128H204V220H214M306 128H316V220H306" />
          {Array.from({ length: 5 }, (_, row) => (
            <g key={row} transform={`translate(221 ${135 + row * 17})`}>
              {[0, 1, 2, 3, 4].map((column) => (
                <rect
                  key={column}
                  x={column * 17}
                  width="9"
                  height="9"
                  fill={column === 2 ? accent : "none"}
                  strokeOpacity={column === 2 ? 1 : 0.4}
                />
              ))}
            </g>
          ))}
        </g>
        <g
          className="art-literature-glyph"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M402 124H481V211" />
          <path d="M391 134H471V221" />
          <path d="M380 144H438L459 165V231H380Z" fill={paper} />
          <path d="M438 144V165H459" />
          <path d="M393 183H444M393 194H444M393 205H429" strokeOpacity=".5" />
          <path d="M393 158H422" stroke={accent} strokeWidth="4" />
        </g>
        <g
          className="art-motion-flow"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M88 281V302H260M260 281V316M432 281V302H260" />
          <Arrowhead x={260} y={314} down />
        </g>
        <rect x="115" y="322" width="290" height="39" fill={accent} />
      </Graphic>
      <Label x={24} y={246} w={148} size={21} weight={750} align="center">
        Neo4j
      </Label>
      <Label x={190} y={246} w={140} size={21} weight={750} align="center">
        Qdrant
      </Label>
      <Label x={362} y={246} w={134} size={21} weight={750} align="center">
        PubMed
      </Label>
      <Label
        x={123}
        y={331}
        w={274}
        size={17}
        weight={700}
        align="center"
        inverse
      >
        Gemini + retrieved context
      </Label>
      <Label x={24} y={380} w={472} size={12}>
        Medical information / not clinically validated
      </Label>
    </>
  );
}

const agentRoles = [
  { x: 66, y: 164, title: "Diagnostician", detail: "Assessment support" },
  { x: 66, y: 240, title: "Treatment advisor", detail: "Plan drafting" },
  { x: 316, y: 164, title: "Referral agent", detail: "Specialist research" },
  { x: 316, y: 240, title: "Appointment agent", detail: "Email drafting only" },
] as const;

function AgentsArtwork() {
  return (
    <>
      <Label
        x={24}
        y={13}
        w={472}
        size={46}
        weight={700}
        className="art-display"
      >
        A crew,
        <br />
        not a crowd.
      </Label>
      <Label x={24} y={105} w={472} size={11}>
        CrewAI / Four specialist roles, two sequential crews
      </Label>
      <Label x={24} y={126} w={218} size={13} weight={750}>
        01 / Medical crew
      </Label>
      <Label x={274} y={126} w={222} size={13} weight={750}>
        02 / Appointment crew
      </Label>
      <Graphic className="art-crews">
        <path d="M24 115H496M260 126V283" stroke={ink} strokeOpacity=".2" />
        <g className="art-motion-flow" stroke={ink} strokeWidth="1.5">
          <path d="M42 184V252M292 184V252" />
          <Arrowhead x={42} y={251} down />
          <Arrowhead x={292} y={251} down />
        </g>
        {[42, 292].map((x) => (
          <g key={x}>
            <circle cx={x} cy="175" r="9" fill={accent} />
            <circle cx={x} cy="261" r="9" stroke={ink} strokeWidth="2" />
          </g>
        ))}
        <path d="M24 317H496" stroke={ink} strokeOpacity=".35" />
        <g stroke={ink} strokeWidth="1.7" strokeLinejoin="round">
          <path d="M26 334H42L50 342V362H26Z" />
          <path d="M42 334V342H50M32 350H43M32 355H43" />
        </g>
      </Graphic>
      {agentRoles.map(({ x, y, title, detail }) => (
        <span className="art-agent-role" key={title}>
          <Label x={x} y={y} w={188} size={17} weight={750}>
            {title}
          </Label>
          <Label x={x} y={y + 29} w={181} size={12}>
            {detail}
          </Label>
        </span>
      ))}
      <Label x={24} y={293} w={472} size={12} weight={600}>
        User-controlled handoff between crews
      </Label>
      <Label x={64} y={331} w={93} size={25} weight={800}>
        {projects.agents.evidence[1][0]}
      </Label>
      <Label x={174} y={341} w={322} size={13}>
        Reports + appointment email drafts
      </Label>
      <Label x={24} y={380} w={472} size={12}>
        Non-clinical / no bookings or emails sent
      </Label>
    </>
  );
}

const translationLanguages = [
  "French",
  "Arabic",
  "Spanish",
  "German",
  "Chinese",
  "Hindi",
] as const;

function PrescriptionArtwork() {
  return (
    <>
      <Label x={24} y={24} w={472} size={35} weight={800}>
        Image to information.
      </Label>
      <Label x={26} y={74} w={205} size={13} weight={600}>
        Cloud Storage / image input
      </Label>
      <Graphic className="art-document-pipeline">
        <g
          className="art-document"
          stroke={ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <path d="M28 108H188L224 144V320H28Z" fill={paper} />
          <path d="M188 108V144H224" />
          <path d="M47 133H95" strokeWidth="4" />
          <path
            d="M49 169H178M49 181H198M49 231H180M49 243H160M49 281H197M49 293H173"
            strokeOpacity=".3"
          />
          <g stroke={accent} strokeWidth="1.2">
            <rect x="43" y="159" width="161" height="29" />
            <rect x="43" y="221" width="144" height="29" />
            <rect x="43" y="271" width="161" height="29" />
          </g>
          <path
            className="art-motion-scan"
            d="M20 205H233"
            stroke={accent}
            strokeWidth="3"
          />
        </g>
        <g className="art-motion-flow" stroke={ink} strokeWidth="1.5">
          <path d="M236 205H273M290 159V186M290 246V273" />
          <Arrowhead x={273} y={205} />
          <Arrowhead x={290} y={186} down />
          <Arrowhead x={290} y={273} down />
        </g>
        {[134, 218, 300].map((y) => (
          <circle key={y} cx="290" cy={y} r="5" fill={accent} />
        ))}
        <path d="M24 353H496" stroke={ink} strokeOpacity=".3" />
      </Graphic>
      <Label x={309} y={112} w={187} size={21} weight={750}>
        Cloud Vision
      </Label>
      <Label x={310} y={143} w={186} size={13}>
        OCR / extract text
      </Label>
      <Label x={309} y={197} w={187} size={21} weight={750}>
        Firestore
      </Label>
      <Label x={310} y={228} w={186} size={13}>
        Match catalog tokens
      </Label>
      <Label x={309} y={279} w={187} size={21} weight={750}>
        Translate API
      </Label>
      <Label x={310} y={310} w={186} size={13}>
        {projects.prescription.evidence[1][0]} translation languages
      </Label>
      <Label x={26} y={332} w={253} size={12}>
        Prototype / not validated
      </Label>
      {translationLanguages.map((language, index) => (
        <Label
          key={language}
          x={24 + index * 80}
          y={374}
          w={72}
          size={13}
          weight={600}
        >
          {language}
        </Label>
      ))}
    </>
  );
}

function RagArtwork() {
  return (
    <>
      <Label x={24} y={22} w={472} size={34} weight={800}>
        One paper. Two paths.
      </Label>
      <Label x={26} y={70} w={470} size={14}>
        LlamaIndex / notebook exploration
      </Label>
      <Graphic className="art-routing-architecture">
        <g
          className="art-paper-stack"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M40 110H116V205M32 118H108V213" />
          <path d="M24 126H100V221H24Z" fill={paper} />
          <path
            d="M37 144H85M37 155H85M37 178H85M37 188H85M37 198H70"
            strokeOpacity=".45"
          />
          <path d="M37 166H78" stroke={accent} strokeWidth="3" />
        </g>
        <g
          className="art-index-construction"
          stroke={ink}
          strokeWidth="1.3"
          strokeDasharray="4 5"
          strokeOpacity=".55"
        >
          <path d="M116 168H152V256H78V279M152 168V232H458V279" />
        </g>
        <path d="M308 117 346 155 308 193 270 155Z" fill={accent} />
        <g
          className="art-motion-route"
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M354 120H346V106H308V117" />
          <Arrowhead x={308} y={117} down />
          <path d="M270 155H218V244H128V269M346 155H390V269" />
          <Arrowhead x={128} y={269} down />
          <Arrowhead x={390} y={269} down />
        </g>
        <g stroke={ink} strokeWidth="1.7">
          <path d="M24 279H234M286 279H496" />
          <path d="M30 299H48M30 307H48M30 315H42" />
          <path
            d="M292 299V316M299 299V316M306 299V316"
            stroke={accent}
            strokeWidth="3"
          />
        </g>
        <g stroke={ink} strokeWidth="1.3">
          <path d="M24 360H52" strokeDasharray="4 5" strokeOpacity=".55" />
          <path d="M280 360H308" />
        </g>
      </Graphic>
      <Label x={26} y={233} w={109} size={17} weight={750}>
        MetaGPT
      </Label>
      <Label
        x={271}
        y={144}
        w={74}
        size={16}
        weight={800}
        inverse
        align="center"
      >
        LLM
      </Label>
      <Label x={361} y={111} w={135} size={16} weight={700}>
        Question
      </Label>
      <Label x={232} y={204} w={146} size={13} align="center">
        LLMSingleSelector
      </Label>
      <Label x={61} y={294} w={173} size={18} weight={750}>
        SummaryIndex
      </Label>
      <Label x={320} y={296} w={176} size={16} weight={750}>
        VectorStoreIndex
      </Label>
      <Label x={26} y={329} w={208} size={13}>
        Whole-document summary
      </Label>
      <Label x={288} y={329} w={208} size={13}>
        Passage retrieval
      </Label>
      <Label x={61} y={352} w={180} size={11}>
        Index construction
      </Label>
      <Label x={317} y={352} w={179} size={11}>
        Query routing
      </Label>
      <Label x={24} y={380} w={472} size={12}>
        Exploratory study / no recorded routing traces
      </Label>
    </>
  );
}

const artworkById = {
  outreach: OutreachArtwork,
  weather: WeatherArtwork,
  symptom: SymptomArtwork,
  agents: AgentsArtwork,
  prescription: PrescriptionArtwork,
  rag: RagArtwork,
} satisfies Record<ProjectId, () => ReactNode>;

/**
 * Parent CSS owns grounds, typography and the --art-* palette. Motion is opt-in:
 * target [data-motion="allowed"] [class*="art-motion-"] inside a
 * prefers-reduced-motion: no-preference media query. All artwork is visible at rest.
 */
export function ProjectArtwork({ id, reduced = false }: ProjectArtworkProps) {
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    true,
  );
  const motionReduced = reduced || prefersReducedMotion;
  const project = projects[id];
  const Artwork = artworkById[id];
  const evidence = project.evidence
    .map(([value, label]) => `${value} ${label}`)
    .join("; ");
  const imageDescription =
    id === "outreach"
      ? " Enlarged crop of the actual n8n company qualification workflow."
      : id === "weather"
        ? ` Chart of all ${sampleForecast.length} repository sample temperatures in Celsius, from t+1 to t+24; not live output.`
        : " Source-derived architecture, not application output or patient data.";

  return (
    <div
      className={`project-art art-${id}`}
      data-project-art={id}
      data-motion={motionReduced ? "reduced" : "allowed"}
      role="img"
      aria-label={`${project.title}. ${project.description} ${evidence}.${imageDescription}`}
      style={{
        position: "relative",
        isolation: "isolate",
        width: "100%",
        aspectRatio: "13 / 10",
        overflow: "hidden",
        containerType: "inline-size",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      <div
        className="art-composition"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0 }}
      >
        <Artwork />
      </div>
    </div>
  );
}
