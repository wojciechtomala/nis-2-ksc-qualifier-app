import type { FieldTree } from '@angular/forms/signals';
import type { Answer, VisibleQuestion } from 'nis2-ksc-rules-engine';

export interface QuestionItem {
  question: VisibleQuestion;
  field: FieldTree<Answer>;
  correctedAnswer: Answer | null;
  sizeCategory: string | null;
  unit: string;
  warnings: string[];
}
