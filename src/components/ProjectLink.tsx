import type { MouseEvent, ReactNode } from 'react';
import type { ProjectId } from '../data/types.ts';
import { projectUrl } from '../lib/urls.ts';

export type ProjectNavigate = (event: MouseEvent<HTMLAnchorElement>, id: ProjectId) => void;

export function ProjectLink({ id, onNavigate, className = 'text-link', children, anchorId }: {
  id: ProjectId; onNavigate: ProjectNavigate; className?: string; children: ReactNode; anchorId?: string;
}) {
  return <a id={anchorId} className={className} href={projectUrl(id)} data-project-link={id} onClick={(event) => onNavigate(event, id)}>{children}</a>;
}
