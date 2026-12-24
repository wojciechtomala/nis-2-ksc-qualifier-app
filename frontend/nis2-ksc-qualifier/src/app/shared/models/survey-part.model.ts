import type { Block, VisibleQuestion } from 'nis2-ksc-rules-engine';

export interface SurveyPart {
  id: string;
  block: Block;
  title: string | null;
  questions: VisibleQuestion[];
}
