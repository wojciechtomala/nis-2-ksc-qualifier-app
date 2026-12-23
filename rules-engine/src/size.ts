import { DONT_KNOW, constants } from './definitions.js';
import type { SizeCategory, Answer, Answers, Size, TwoYearRule } from './types.js';

const CATEGORIES: readonly SizeCategory[] = ['MICRO', 'SMALL', 'MEDIUM', 'LARGE'];

export function asCategory(value: Answer | undefined): SizeCategory | null {
  return CATEGORIES.find((category) => category === value) ?? null;
}

export function sizeCategory(headcount: number, turnoverEur: number, balanceSheetEur: number): SizeCategory {
  for (const name of ['MICRO', 'SMALL', 'MEDIUM'] as const) {
    const threshold = constants.sizeThresholds[name];
    if (
      headcount < threshold.headcountBelow &&
      (turnoverEur <= threshold.turnoverUpTo || balanceSheetEur <= threshold.balanceSheetUpTo)
    )
      return name;
  }
  return 'LARGE';
}

export function establishedCategory(
  fromData: SizeCategory,
  current: SizeCategory | null,
  previous: SizeCategory | null,
): SizeCategory {
  if (current === null || current === fromData) return fromData;
  if (previous === null) return current;
  const currentIndex = CATEGORIES.indexOf(current);
  const dataIndex = CATEGORIES.indexOf(fromData);
  const previousIndex = CATEGORIES.indexOf(previous);
  if (dataIndex > currentIndex && previousIndex > currentIndex) return previousIndex < dataIndex ? previous : fromData;
  if (dataIndex < currentIndex && previousIndex < currentIndex) return previousIndex > dataIndex ? previous : fromData;
  return current;
}

export function toEur(amount: number, answers: Answers): number | null {
  if (answers.H2 !== 'PLN') return amount;
  return typeof answers.H7 === 'number' ? Math.round((amount / answers.H7) * 100) / 100 : null;
}

function categoryFromAnswers(answers: Answers, keys: readonly [string, string, string]): SizeCategory | null {
  const [headcount, turnover, balanceSheet] = keys.map((key) => answers[key]);
  if (answers.H2 === undefined) return null;
  if (typeof headcount !== 'number' || typeof turnover !== 'number' || typeof balanceSheet !== 'number') return null;
  const turnoverEur = toEur(turnover, answers);
  const balanceSheetEur = toEur(balanceSheet, answers);
  return turnoverEur === null || balanceSheetEur === null
    ? null
    : sizeCategory(headcount, turnoverEur, balanceSheetEur);
}

export function categoryFromData(answers: Answers): SizeCategory | null {
  return categoryFromAnswers(answers, ['H4', 'H5', 'H6']);
}

function twoYearRule(answers: Answers, fromData: SizeCategory, established: SizeCategory): TwoYearRule {
  if (answers.H12 === DONT_KNOW) return 'UNKNOWN';
  const current = asCategory(answers.H12);
  if (current === null || current === fromData) return 'NO_CHANGE';
  return established === current ? 'KEPT' : 'CHANGED';
}

export function determineSize(answers: Answers): Size | null {
  const fromData = categoryFromData(answers);
  if (fromData === null) return null;
  const established = establishedCategory(fromData, asCategory(answers.H12), asCategory(answers.H12a));
  return {
    fromData,
    established,
    own: answers.H1 === 'YES' ? categoryFromAnswers(answers, ['H8a', 'H8b', 'H8c']) : null,
    twoYearRule: twoYearRule(answers, fromData, established),
    groupException: 'NONE',
  };
}
