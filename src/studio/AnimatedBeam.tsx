/* Adapted from Magic UI Animated Beam. MIT, Copyright (c) Magic UI.
 * Original: magicuidesign/magicui/apps/www/registry/magicui/animated-beam.tsx.
 * Local changes: CSS classes, explicit pause/reduced-motion support, no utility dependency. */
import { useEffect, useId, useState, type RefObject } from "react";
import { motion } from "motion/react";

export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  paused = false,
  delay = 0,
}: {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  curvature?: number;
  paused?: boolean;
  delay?: number;
}) {
  const id = useId();
  const [path, setPath] = useState({ d: "", width: 0, height: 0 });
  useEffect(() => {
    const update = () => {
      const container = containerRef.current,
        from = fromRef.current,
        to = toRef.current;
      if (!container || !from || !to) return;
      const bounds = container.getBoundingClientRect();
      const a = from.getBoundingClientRect(),
        b = to.getBoundingClientRect();
      const x1 = a.left - bounds.left + a.width / 2;
      const y1 = a.top - bounds.top + a.height / 2;
      const x2 = b.left - bounds.left + b.width / 2;
      const y2 = b.top - bounds.top + b.height / 2;
      setPath({
        d: `M ${x1},${y1} Q ${(x1 + x2) / 2},${y1 - curvature} ${x2},${y2}`,
        width: bounds.width,
        height: bounds.height,
      });
    };
    const observer = new ResizeObserver(update);
    for (const ref of [containerRef, fromRef, toRef])
      if (ref.current) observer.observe(ref.current);
    update();
    return () => observer.disconnect();
  }, [containerRef, fromRef, toRef, curvature]);
  return (
    <svg
      className="animated-beam"
      width={path.width}
      height={path.height}
      viewBox={`0 0 ${path.width} ${path.height}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d={path.d}
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity=".2"
      />
      <path
        d={path.d}
        stroke={`url(#${id})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <defs>
        <motion.linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          initial={false}
          animate={{
            x1: paused ? "0%" : ["10%", "110%"],
            x2: paused ? "100%" : ["0%", "100%"],
            y1: "0%",
            y2: "0%",
          }}
          transition={{
            delay: paused ? 0 : delay,
            duration: paused ? 0 : 4,
            ease: [0.16, 1, 0.3, 1],
            repeat: paused ? 0 : Infinity,
          }}
        >
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop stopColor="currentColor" />
          <stop offset="32.5%" stopColor="#99c8ff" />
          <stop offset="100%" stopColor="#99c8ff" stopOpacity="0" />
        </motion.linearGradient>
      </defs>
    </svg>
  );
}
