import { addMonths } from './dates.js';
import { dateConstant, definitions, periodConstant } from './definitions.js';
import { asCategory } from './size.js';
import type {
  SizeCategory,
  RegistrationCode,
  Answer,
  Answers,
  Status,
  ResultStatus,
  Condition,
  QuestionCondition,
  Size,
} from './types.js';

export interface ActivityInContext {
  id: string;
  groups: readonly string[];
}

export interface ResultContext {
  status: ResultStatus;
  qualifying: readonly (ActivityInContext & { status: ResultStatus })[];
  size: Size | null;
  reasons: readonly string[];
  flags: readonly string[];
  registration: RegistrationCode | null;
}

export interface Context {
  assessmentDate: string;
  answers: Answers;
  activities: readonly ActivityInContext[];
  categoryFromData: SizeCategory | null;
  rejectedBySize: () => boolean;
  warnings: readonly string[];
  result: ResultContext | null;
}

export function asCodes(answer: Answer | undefined): string[] {
  if (Array.isArray(answer)) return answer;
  return typeof answer === 'string' ? [answer] : [];
}

function isQuestionConditionMet(condition: QuestionCondition, context: Context): boolean {
  const answer = context.answers[condition.question];
  if (answer === undefined) return false;
  if (condition.greaterThan !== undefined) {
    const other = context.answers[condition.greaterThan];
    return typeof answer === 'number' && typeof other === 'number' && answer > other;
  }
  if (condition.olderThan !== undefined) {
    return (
      typeof answer === 'string' && addMonths(answer, periodConstant(condition.olderThan)) < context.assessmentDate
    );
  }
  const codes = asCodes(answer);
  const only = (code: string) => codes.length === 1 && codes[0] === code;
  if (condition.equals !== undefined) return only(condition.equals);
  if (condition.notEquals !== undefined) return !only(condition.notEquals);
  if (condition.contains !== undefined) return codes.includes(condition.contains);
  if (condition.oneOf !== undefined) return condition.oneOf.some((code) => codes.includes(code));
  if (condition.noneOf !== undefined) return !condition.noneOf.some((code) => codes.includes(code));
  return true;
}

function isResultConditionMet(condition: Condition, result: ResultContext): boolean {
  if ('status' in condition) return condition.status.includes(result.status);
  if ('qualifying' in condition) {
    const { activity, group, outsideGroup, status } = condition.qualifying;
    return result.qualifying.some(
      (candidate) =>
        (activity === undefined || candidate.id === activity) &&
        (group === undefined || candidate.groups.includes(group)) &&
        (outsideGroup === undefined || !candidate.groups.includes(outsideGroup)) &&
        (status === undefined || candidate.status === status),
    );
  }
  if ('category' in condition) return result.size !== null && condition.category.includes(result.size.established);
  if ('reason' in condition) return condition.reason.some((reason) => result.reasons.includes(reason));
  if ('flag' in condition) return result.flags.includes(condition.flag);
  if ('registration' in condition)
    return result.registration !== null && condition.registration.includes(result.registration);
  if ('groupException' in condition) return result.size?.groupException === condition.groupException;
  if ('twoYearRule' in condition)
    return result.size !== null && condition.twoYearRule.includes(result.size.twoYearRule);
  return false;
}

export function isMet(condition: Condition | undefined, context: Context): boolean {
  if (condition === undefined || 'always' in condition) return true;
  if ('all' in condition) return condition.all.every((part) => isMet(part, context));
  if ('any' in condition) return condition.any.some((part) => isMet(part, context));
  if ('not' in condition) return !isMet(condition.not, context);
  if ('named' in condition) {
    const named = definitions.conditions[condition.named];
    return named !== undefined && isMet(named, context);
  }
  if ('question' in condition) return isQuestionConditionMet(condition, context);
  if ('activity' in condition) return context.activities.some((activity) => activity.id === condition.activity);
  if ('activityInGroup' in condition)
    return context.activities.some((activity) => activity.groups.includes(condition.activityInGroup));
  if ('activityOutsideGroup' in condition)
    return context.activities.some((activity) => !activity.groups.includes(condition.activityOutsideGroup));
  if ('categoryDiffersFrom' in condition) {
    const given = asCategory(context.answers[condition.categoryDiffersFrom]);
    return given !== null && context.categoryFromData !== null && given !== context.categoryFromData;
  }
  if ('preliminaryResult' in condition) return context.rejectedBySize();
  if ('warning' in condition) return condition.warning.some((code) => context.warnings.includes(code));
  if ('before' in condition) return context.assessmentDate < dateConstant(condition.before);
  return context.result !== null && isResultConditionMet(condition, context.result);
}
