import type { Answer } from 'nis2-ksc-rules-engine';
import {
  AMOUNT_QUESTIONS,
  HEADCOUNT_QUESTIONS,
  QUESTIONS,
} from '@shared/constants/questions.constants';

export function unitOf(question: string, currency: Answer | undefined): string {
  if (HEADCOUNT_QUESTIONS.includes(question)) return 'RJR';
  if (question === QUESTIONS.euroRate) return 'zł';
  return AMOUNT_QUESTIONS.includes(question) ? (currency === 'EUR' ? 'EUR' : 'zł') : '';
}
