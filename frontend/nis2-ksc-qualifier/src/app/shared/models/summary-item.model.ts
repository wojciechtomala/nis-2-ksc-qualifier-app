import type { Answer, VisibleQuestion } from 'nis2-ksc-rules-engine';

export interface SummaryAnswer {
  question: VisibleQuestion;
  answer: Answer | undefined;
  unit: string;
  warnings: string[];
}

export interface SummaryItem {
  path: string;
  mark: string;
  name: string;
  answers: SummaryAnswer[];
}
