import { useEffect, useState, type ComponentType } from "react";
import type { DotGridProps } from "../vendor/reactbits/DotGrid.jsx";
import { useMediaQuery } from "../hooks/useMediaQuery.ts";

export function AmbientGrid({
  enhanced,
  paused,
  reduced,
}: {
  enhanced: boolean;
  paused: boolean;
  reduced: boolean;
}) {
  const [dark, setDark] = useState(false);
  const interactive = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [engaged, setEngaged] = useState(false);
  const [Grid, setGrid] = useState<ComponentType<DotGridProps> | null>(null);
  useEffect(() => {
    if (!enhanced || reduced || !interactive) return;
    const engage = () => setEngaged(true);
    window.addEventListener("pointermove", engage, {
      once: true,
      passive: true,
    });
    return () => window.removeEventListener("pointermove", engage);
  }, [enhanced, interactive, reduced]);
  useEffect(() => {
    if (!enhanced || reduced || !interactive || !engaged) return;
    let active = true;
    void import("../vendor/reactbits/DotGrid.jsx")
      .then(({ default: Component }) => {
        if (active) setGrid(() => Component);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [enhanced, reduced, interactive, engaged]);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.dataset.theme === "dark");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <div className="ambient-grid" aria-hidden="true">
      {enhanced && !reduced && interactive && engaged && Grid && (
        <Grid
          dotSize={2}
          gap={24}
          baseColor={dark ? "#858880" : "#81867e"}
          activeColor={dark ? "#cde79d" : "#526a2d"}
          opacity={dark ? 0.35 : 0.3}
          proximity={130}
          strength={0.35}
          bounce={0.2}
          tension={0.06}
          returnDuration={0.65}
          swell={0.1}
          stretch={0.15}
          glow={0}
          fade={0.15}
          intro={false}
          clickShock={false}
          paused={paused}
          dpr={1.5}
        />
      )}
    </div>
  );
}
