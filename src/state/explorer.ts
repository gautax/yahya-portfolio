import { projects } from '../data/projects.ts';
import { projectIds, type Project, type ProjectFilter, type ProjectId } from '../data/types.ts';

export interface ExplorerState {
  readonly projectId: ProjectId;
  readonly filter: ProjectFilter;
  readonly selectedTools: Partial<Record<ProjectId, number>>;
  readonly hour: number;
}

export type ExplorerAction =
  | { type: 'select-project'; id: ProjectId; resetFilter?: boolean }
  | { type: 'filter'; filter: ProjectFilter }
  | { type: 'select-tool'; index: number }
  | { type: 'forecast'; hour: number };

export const initialExplorerState: ExplorerState = { projectId: 'outreach', filter: 'all', selectedTools: {}, hour: 1 };
export const getProject = (id: ProjectId): Project => projects[id];
export const visibleProjectIds = (filter: ProjectFilter): readonly ProjectId[] => projectIds.filter((id) => filter === 'all' || getProject(id).categories.includes(filter));

export function explorerReducer(state: ExplorerState, action: ExplorerAction): ExplorerState {
  switch (action.type) {
    case 'select-project':
      return { ...state, projectId: action.id, filter: action.resetFilter ? 'all' : state.filter };
    case 'filter': {
      const visible = visibleProjectIds(action.filter);
      return { ...state, filter: action.filter, projectId: visible.includes(state.projectId) ? state.projectId : visible[0] ?? 'outreach' };
    }
    case 'select-tool': {
      const max = getProject(state.projectId).stack.length - 1;
      const index = Number.isFinite(action.index) ? Math.max(0, Math.min(max, Math.trunc(action.index))) : 0;
      return { ...state, selectedTools: { ...state.selectedTools, [state.projectId]: index } };
    }
    case 'forecast':
      return { ...state, hour: Number.isFinite(action.hour) ? Math.max(1, Math.min(24, Math.trunc(action.hour))) : 1 };
  }
}
