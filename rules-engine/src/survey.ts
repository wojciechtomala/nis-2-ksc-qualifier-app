import { isValidDate } from './dates.js';
import { dateConstant, definitions, constants } from './definitions.js';
import { knownKeys } from './options.js';
import { dontKnowKeys, rejectedBySize } from './assessment.js';
import { walkThrough, type Flow } from './flow.js';
import { buildReport } from './report.js';
import { issue } from './validation.js';
import { categoryFromData } from './size.js';
import { determineResult } from './result.js';
import type { Assessment, Answers, Question, SurveyState, ValidationIssue } from './types.js';

interface CheckedSurvey {
  state: SurveyState;
  flow: Flow | null;
}

function asAnswers(value: unknown): Answers | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Answers) : null;
}

function check(answers: unknown, assessmentDate: unknown): CheckedSurvey {
  const rawAnswers = asAnswers(answers);
  const valid = isValidDate(assessmentDate) && assessmentDate >= dateConstant('AMENDMENT_EFFECTIVE_DATE');
  const errors: ValidationIssue[] = [
    ...(valid ? [] : [issue('assessmentDate', 'V-04')]),
    ...(rawAnswers === null ? [issue(null, 'V-02')] : []),
    ...Object.keys(rawAnswers ?? {})
      .filter((key) => !knownKeys.has(key))
      .map((key) => issue(key, 'V-02')),
  ];
  const flow = valid ? walkThrough(rawAnswers ?? {}, assessmentDate, rejectedBySize) : null;
  const count = flow ? dontKnowKeys(flow).length : 0;
  const limit = constants.limits.DONT_KNOW;
  if (flow) errors.push(...flow.errors.values());
  if (count > limit) errors.push(issue(null, 'V-05'));
  return {
    flow,
    state: {
      assessmentDate: valid ? assessmentDate : '',
      questions: flow?.questions ?? [],
      answers: flow?.answers ?? {},
      errors,
      warnings: flow?.warnings ?? [],
      corrections: flow?.corrections ?? [],
      endedEarly: flow?.ending != null,
      complete: errors.length === 0,
      dontKnow: { count, limit },
      categoryFromData: flow ? categoryFromData(flow.answers) : null,
    },
  };
}

export function surveyState(answers: unknown, assessmentDate: string): SurveyState {
  return check(answers, assessmentDate).state;
}

export function assess(answers: unknown, assessmentDate: string): Assessment {
  const {
    state: { errors, warnings },
    flow,
  } = check(answers, assessmentDate);
  if (flow === null || errors.length > 0) return { errors, warnings, result: null, report: null };
  const assessment = determineResult(flow);
  return { errors, warnings, result: assessment.result, report: buildReport(assessment) };
}

function withoutQuestions<T>(answers: Record<string, T>, skip: (question: Question) => boolean): Record<string, T> {
  const skipped = new Set(definitions.questions.filter(skip).map(({ id }) => id));
  return Object.fromEntries(Object.entries(answers).filter(([key]) => !skipped.has(key)));
}

export function answersToSend<T>(answers: Record<string, T>): Record<string, T> {
  return withoutQuestions(answers, ({ localOnly }) => localOnly === true);
}

export function answersToSave<T>(answers: Record<string, T>): Record<string, T> {
  return withoutQuestions(answers, ({ persistent }) => !persistent);
}
