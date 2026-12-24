import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';

export type StepState = 'current' | 'done' | 'skipped' | 'upcoming';

export interface StepPart {
  path: string;
  name: string;
  current: boolean;
  available: boolean;
}

export interface Step {
  path: string;
  name: string;
  mark: string;
  icon: IconDefinition | null;
  state: StepState;
  available: boolean;
  parts: StepPart[];
}
