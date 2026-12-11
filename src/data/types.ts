export const projectIds = ['outreach', 'weather', 'symptom', 'agents', 'prescription', 'rag'] as const;
export type ProjectId = typeof projectIds[number];
export type ProjectCategory = 'automation' | 'ml' | 'genai' | 'cloud';
export type ProjectFilter = 'all' | ProjectCategory;
export type FlowStage = 0 | 1 | 2 | 3;
export type PreviewKind = 'image' | 'forecast' | 'retrieval' | 'agents' | 'document' | 'concept';
export type TextPair = readonly [string, string];

export interface Project {
  readonly title: string;
  readonly category: string;
  readonly categories: readonly ProjectCategory[];
  readonly description: string;
  readonly flow: readonly [string, string, string, string];
  readonly stages: readonly (readonly FlowStage[])[];
  readonly proof: string;
  readonly evidence: readonly TextPair[];
  readonly preview: { readonly kind: PreviewKind; readonly label: string; readonly caption: string; readonly source: string };
  readonly links: readonly (readonly [string, string, 'github' | 'video' | 'article'])[];
  readonly stack: readonly TextPair[];
}

export type SignalId = 'outreach' | 'weather' | 'symptom';
export interface SignalStudy {
  readonly name: string;
  readonly nodes: readonly [readonly [string, string, string], readonly [string, string, string], readonly [string, string, string]];
}

export function isProjectId(value: unknown): value is ProjectId {
  return typeof value === 'string' && projectIds.some((id) => id === value);
}
