/* Adapted from Motion Primitives AnimatedBackground, MIT, Copyright (c) Ibelick.
 * Controlled selection preserves SSR and click-locked reading. */
import {
  Children,
  cloneElement,
  useId,
  type ReactElement,
  type MouseEventHandler,
} from "react";
import { motion } from "motion/react";

type SelectionChild = ReactElement<{
  "data-id": string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children?: React.ReactNode;
}>;
export function AnimatedBackground({
  children,
  value,
  reduced = false,
}: {
  children: SelectionChild[];
  value: string;
  reduced?: boolean;
}) {
  const id = useId();
  return Children.map(children, (child) =>
    cloneElement(
      child,
      {},
      <>
        {child.props["data-id"] === value && (
          <motion.span
            className="study-active"
            aria-hidden="true"
            layoutId={`selection-${id}`}
            transition={{
              duration: reduced ? 0 : 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        )}
        <span>{child.props.children}</span>
      </>,
    ),
  );
}
