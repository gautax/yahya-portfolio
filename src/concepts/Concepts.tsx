import { useState } from "react";
import { IntelligenceScene } from "../components/IntelligenceScene.tsx";
import { Icon, Symbols } from "../components/Icon.tsx";
import { assetUrl } from "../lib/urls.ts";
import { sampleForecast } from "../data/projects.ts";
import "./concepts.css";

export function Concepts({ variant }: { variant: string }) {
  const [mode, setMode] = useState(
    variant === "signal" ? 2 : variant === "research" ? 1 : 0,
  );
  const [paused, setPaused] = useState(false);
  const research = variant === "research";
  const signal = variant === "signal";
  return (
    <div className={`concept concept-${variant}`}>
      <Symbols />
      <header className="concept-header">
        <a href="#" className="concept-brand">
          <span className="concept-mark">
            y<span>m</span>
          </span>
          <span>Yahya Menkari</span>
        </a>
        <nav>
          <a href="#work">Selected work</a>
          <a href="#about">About</a>
          <a href="mailto:yahya.menkari.ai@gmail.com">
            Let's talk <Icon name="arrow" />
          </a>
        </nav>
        <a
          className="concept-resume"
          href={assetUrl("YahyaMenkari-CV-2026-ATS.pdf")}
        >
          Resume <Icon name="download" />
        </a>
      </header>
      <main>
        <section className="concept-hero">
          <IntelligenceScene
            mode={mode}
            paused={paused}
            light={research}
            centered={signal || research}
          />
          {research ? (
            <>
              <div className="research-top">
                <span>AI & Big Data Engineer</span>
                <span>Morocco / Working globally</span>
              </div>
              <h1>
                Research, meet
                <br />
                <em>the real world.</em>
              </h1>
              <p className="concept-description">
                I'm Yahya. I build AI systems at the intersection of research,
                data and thoughtful product engineering.
              </p>
              <a className="concept-cta" href="#work">
                Explore my work <Icon name="arrow" />
              </a>
              <div className="research-note">
                <span>Experiment / 01</span>
                <p>
                  Complexity behind it.
                  <br />
                  Clarity in front of it.
                </p>
              </div>
            </>
          ) : signal ? (
            <>
              <div className="signal-heading">
                <span>Independent AI engineering</span>
                <h1>
                  Ideas into
                  <br />
                  <em>intelligence.</em>
                </h1>
              </div>
              <div className="signal-left">
                <p>
                  Research-informed.
                  <br />
                  Purposefully built.
                </p>
                <a href="#work">
                  Explore selected work <Icon name="arrow" />
                </a>
              </div>
              <div className="signal-right">
                <span>Yahya Menkari</span>
                <p>
                  AI & Big Data Engineer
                  <br />
                  Based in Morocco
                </p>
              </div>
            </>
          ) : (
            <div className="aperture-copy">
              <div className="concept-role">
                <span /> AI & Big Data Engineer
              </div>
              <h1>
                AI systems.
                <br />
                <em>Human intent.</em>
              </h1>
              <p>
                I connect research, data and design to build intelligent
                products people can actually use.
              </p>
              <div className="concept-actions">
                <a className="concept-cta" href="#work">
                  Explore the work <Icon name="arrow" />
                </a>
                <a href="#about">
                  Meet the engineer <Icon name="down" />
                </a>
              </div>
            </div>
          )}
          <div className="concept-bottom">
            <div className="concept-system">
              <span>
                {
                  [
                    "From evidence to outreach",
                    "From observations to a forecast",
                    "From knowledge to context",
                  ][mode]
                }
              </span>
              <div className="concept-modes">
                {["Automate", "Predict", "Retrieve"].map((name, i) => (
                  <button
                    key={name}
                    onClick={() => setMode(i)}
                    aria-pressed={mode === i}
                  >
                    {name}
                  </button>
                ))}
                <button
                  className="concept-pause"
                  aria-label={paused ? "Resume animation" : "Pause animation"}
                  onClick={() => setPaused(!paused)}
                >
                  <Icon name={paused ? "play" : "pause"} />
                </button>
              </div>
            </div>
            <span className="concept-footer-note">
              Research in Morocco & Bulgaria <Icon name="down" />
            </span>
          </div>
        </section>
        <section className="concept-work" id="work">
          <div>
            <span>Selected work</span>
            <h2>
              {research
                ? "Built from curiosity."
                : signal
                  ? "Less theory. More possibility."
                  : "From a question to a working system."}
            </h2>
          </div>
          <div className="concept-products">
            <article>
              <div className="concept-window">
                <div>
                  <i />
                  <i />
                  <i />
                  <span>Company qualification</span>
                </div>
                <img
                  src={assetUrl("outreach-workflow.webp")}
                  alt="Actual outreach qualification workflow"
                />
              </div>
              <h3>Intelligence, with a human in the loop.</h3>
              <p>AI Job Discovery & Outreach Platform</p>
            </article>
            <article className="concept-weather">
              <div className="concept-forecast">
                <span>24-hour forecast</span>
                <strong>
                  25.2<span> C</span>
                </strong>
                <svg viewBox="0 0 500 160">
                  <polyline
                    fill="none"
                    points={sampleForecast
                      .map(
                        (v, i) => `${(i / 23) * 500},${((28 - v) / 16) * 160}`,
                      )
                      .join(" ")}
                  />
                </svg>
                <small>Repository sample / not live weather</small>
              </div>
              <h3>A little further into tomorrow.</h3>
              <p>Machine-learning weather forecasting</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
