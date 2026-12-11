import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { Icon } from "../components/Icon.tsx";
import type { ProjectNavigate } from "../components/ProjectLink.tsx";
import { AmbientGrid } from "./AmbientGrid.tsx";
import Workbench from "./Workbench.tsx";

export function Hero({
  enhanced,
  reduced,
  inactive,
  onProjectNavigate,
}: {
  enhanced: boolean;
  reduced: boolean;
  inactive: boolean;
  onProjectNavigate: ProjectNavigate;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const [paused, setPaused] = useState(reduced);
  useEffect(() => {
    if (reduced) setPaused(true);
  }, [reduced]);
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
      <AmbientGrid
        enhanced={enhanced}
        reduced={reduced}
        paused={paused || inactive}
      />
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
      <Workbench
        enhanced={enhanced}
        reduced={reduced}
        paused={paused}
        inactive={inactive}
        onPausedChange={setPaused}
        onProjectNavigate={onProjectNavigate}
      />
      <div className="hero-bottomline wrap">
        <span>
          <i /> Open to AI & ML opportunities
        </span>
        <a href="#about">
          A curious mind, a builder's instinct <Icon name="arrow" />
        </a>
      </div>
    </section>
  );
}
