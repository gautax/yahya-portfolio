import { BASE_PATH } from '../config.ts';
import type { ProjectId } from '../data/types.ts';

export function assetUrl(path: string): string {
  return `${BASE_PATH}assets/${path}`;
}

export function projectUrl(id: ProjectId): string {
  return `${BASE_PATH}?project=${id}#projects`;
}
