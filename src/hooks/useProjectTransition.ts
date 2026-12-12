import { useCallback, useEffect, useRef } from "react";

interface ProjectTransition {
  from: HTMLElement;
  to: HTMLElement;
  oldFrom: string;
  oldTo: string;
  applied: boolean;
  view: ViewTransition | null;
}

const name = "project-focus";

export function useProjectTransition() {
  const current = useRef<ProjectTransition | null>(null);
  const cancel = useCallback((preserveApplied = false) => {
    const task = current.current;
    if (!task || (preserveApplied && task.applied)) return;
    current.current = null;
    task.view?.skipTransition();
    task.from.style.viewTransitionName = task.oldFrom;
    task.to.style.viewTransitionName = task.oldTo;
    delete document.documentElement.dataset.projectTransition;
    delete document.documentElement.dataset.projectSurface;
  }, []);
  useEffect(() => () => cancel(), [cancel]);

  const run = useCallback(
    (
      from: HTMLElement | null,
      to: HTMLElement | null,
      update: () => void,
      closing = false,
    ) => {
      cancel();
      const rect = (closing ? to : from)?.getBoundingClientRect();
      if (
        !document.startViewTransition ||
        document.hidden ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !from?.isConnected ||
        !to?.isConnected ||
        !rect ||
        rect.width === 0 ||
        rect.height === 0 ||
        rect.bottom <= 0 ||
        rect.top >= innerHeight
      ) {
        update();
        return;
      }
      const task: ProjectTransition = {
        from,
        to,
        oldFrom: from.style.viewTransitionName,
        oldTo: to.style.viewTransitionName,
        applied: false,
        view: null,
      };
      current.current = task;
      document.documentElement.dataset.projectTransition = closing
        ? "closing"
        : "opening";
      document.documentElement.dataset.projectSurface = (closing
        ? to
        : from
      ).classList.contains("workbench-card")
        ? "print"
        : "gallery";
      from.style.viewTransitionName = name;
      const finish = () => {
        if (current.current === task) cancel();
      };
      // flushSync in update commits the native dialog before the new snapshot.
      task.view = document.startViewTransition(() => {
        if (current.current !== task) return;
        from.style.viewTransitionName = task.oldFrom;
        to.style.viewTransitionName = name;
        task.applied = true;
        update();
      });
      void task.view.ready.catch(() => {});
      void task.view.finished.then(finish, finish);
    },
    [cancel],
  );

  return { run, cancel };
}
