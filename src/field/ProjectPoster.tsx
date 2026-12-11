import type { ProjectId } from "../data/types.ts";
import { ProjectArtwork } from "./ProjectArtwork.tsx";

export function ProjectPoster({
  id,
  reduced = false,
}: {
  id: ProjectId;
  reduced?: boolean;
}) {
  return (
    <div className={`project-poster poster-${id}`}>
      <div className="poster-surface">
        <ProjectArtwork id={id} reduced={reduced} />
      </div>
    </div>
  );
}
