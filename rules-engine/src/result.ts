import { definitions, messages, RULES_VERSION } from './definitions.js';
import { dontKnowKeys, assessEntity, rank, variants, type EntityAssessment } from './assessment.js';
import { flowContext, type Flow } from './flow.js';
import { standaloneActivities, determineDeadlines } from './deadlines.js';
import { isMet, type Context } from './conditions.js';
import type { ActivityAssessment, Ground, Status, ResultStatus, ResultVariant, Result } from './types.js';

export interface ResultWithFlow {
  result: Result;
  flow: Flow;
}

interface VariantResult extends ResultWithFlow {
  answers: Record<string, string>;
  result: Result & { status: Status };
}

export const isCovered = (status: ResultStatus): boolean => status === 'ESSENTIAL' || status === 'IMPORTANT';

const unique = <T>(items: Iterable<T>): T[] => [...new Set(items)];

const inRuleOrder = (applied: ReadonlySet<string>) =>
  definitions.rules.map(({ id }) => id).filter((id) => applied.has(id));

export function resultContext(result: Result, flow: Flow): Context {
  return {
    ...flowContext(flow),
    result: {
      status: result.status,
      qualifying: result.activities
        .filter(({ status }) => isCovered(status))
        .map(({ activity, status }) => ({ id: activity, groups: flow.candidates.get(activity)?.groups ?? [], status })),
      size: result.size,
      reasons: result.reasons,
      flags: result.flags,
      registration: result.deadlines?.registration ?? null,
    },
  };
}

function nbpRate({ answers: { H2, H3, H7 } }: Flow): Result['nbpRate'] {
  return H2 === 'PLN' && typeof H3 === 'string' && typeof H7 === 'number' ? { date: H3, rate: H7 } : null;
}

function hasSeveralGrounds(flow: Flow, assessment: EntityAssessment): boolean {
  const considered = standaloneActivities(assessment).filter(
    ({ activity }) => flow.candidates.get(activity)?.rejection === null,
  );
  return assessment.grounds.length + considered.length > 1;
}

function appliedRules(flow: Flow, assessment: EntityAssessment, result: Result): string[] {
  const context = resultContext(result, flow);
  return inRuleOrder(
    new Set([
      ...(flow.ending ? [flow.ending.rule] : []),
      ...assessment.grounds.map(({ rule }) => rule),
      ...assessment.activities.flatMap(({ rules }) => rules),
      ...assessment.noMatches.map(({ rule }) => rule),
      ...(hasSeveralGrounds(flow, assessment) ? ['KSC-PIER'] : []),
      ...definitions.rules.filter(({ condition }) => condition && isMet(condition, context)).map(({ id }) => id),
    ]),
  );
}

function buildResult(flow: Flow): Result & { status: Status } {
  const assessment = assessEntity(flow);
  const result: Result & { status: Status } = {
    rulesVersion: RULES_VERSION,
    assessmentDate: flow.assessmentDate,
    status: assessment.status,
    sizeCategory: assessment.size?.established ?? null,
    size: assessment.size,
    grounds: assessment.grounds.map(({ question, status, rule }) => ({ question, status, rule })),
    activities: assessment.activities.map(({ activity, status, reason, rules }) => ({
      activity,
      status,
      reason,
      rules,
    })),
    activitiesForRegistration: assessment.activities
      .filter(({ status }) => isCovered(status))
      .map(({ activity }) => activity),
    rules: [],
    reasons: assessment.reasons,
    flags: [],
    deadlines: null,
    nbpRate: nbpRate(flow),
    notes: [],
    possibleStatuses: [assessment.status],
    decidingQuestions: [],
    variants: [],
  };
  const context = resultContext(result, flow);
  result.flags = messages.flags.filter(({ condition }) => isMet(condition, context)).map(({ id }) => id);
  result.deadlines = determineDeadlines(flow, assessment, result.flags.includes('EX_OFFICIO_REGISTRATION'));
  result.rules = appliedRules(flow, assessment, result);
  return result;
}

function changesStatus(key: string, results: VariantResult[]): boolean {
  const statuses = new Map<string, Status>();
  return results.some(({ answers, result }) => {
    const others = JSON.stringify({ ...answers, [key]: null });
    const previous = statuses.get(others);
    statuses.set(others, result.status);
    return previous !== undefined && previous !== result.status;
  });
}

function common<T>(lists: T[][]): T[] {
  const [first = [], ...rest] = lists.map((list) => list.map((element) => JSON.stringify(element)));
  return first
    .filter((element) => rest.every((list) => list.includes(element)))
    .map((element) => JSON.parse(element) as T);
}

function mergeActivities(results: VariantResult[]): ActivityAssessment[] {
  return definitions.activities.flatMap(({ id }) => {
    const assessments = results.map(({ result }) => result.activities.find(({ activity }) => activity === id));
    if (assessments.every((assessment) => assessment === undefined)) return [];
    const statuses = unique(assessments.map((assessment) => assessment?.status ?? 'NOT_COVERED'));
    const reasons = unique(assessments.map((assessment) => assessment?.reason ?? null));
    return [
      {
        activity: id,
        status: statuses.length === 1 && statuses[0] ? statuses[0] : 'UNDETERMINED',
        reason: reasons.length === 1 ? (reasons[0] ?? null) : null,
        rules: unique(assessments.flatMap((assessment) => assessment?.rules ?? [])),
      },
    ];
  });
}

function summarizeVariants(results: VariantResult[], decidingKeys: string[]): ResultVariant[] {
  const summary = new Map<string, ResultVariant>();
  for (const { answers, result } of results) {
    const relevant = Object.fromEntries(decidingKeys.map((key) => [key, answers[key] ?? '']));
    summary.set(JSON.stringify(relevant), { answers: relevant, status: result.status });
  }
  return [...summary.values()];
}

function undeterminedResult(flow: Flow, variantResults: VariantResult[], statuses: Status[]): Result {
  const results = variantResults.map(({ result }) => result);
  const categories = unique(results.flatMap(({ sizeCategory }) => sizeCategory ?? []));
  const activities = mergeActivities(variantResults);
  const decidingKeys = dontKnowKeys(flow).filter((key) => changesStatus(key, variantResults));
  return {
    rulesVersion: RULES_VERSION,
    assessmentDate: flow.assessmentDate,
    status: 'UNDETERMINED',
    sizeCategory: categories.length === 1 ? (categories[0] ?? null) : null,
    size: categories.length === 1 ? (results.find(({ size }) => size !== null)?.size ?? null) : null,
    grounds: common<Ground>(results.map(({ grounds }) => grounds)),
    activities,
    activitiesForRegistration: activities.filter(({ status }) => isCovered(status)).map(({ activity }) => activity),
    rules: inRuleOrder(new Set([...common(results.map(({ rules }) => rules)), 'INT-NIEWIEM'])),
    reasons: [],
    flags: common(results.map(({ flags }) => flags)),
    deadlines: null,
    nbpRate: nbpRate(flow),
    notes: [],
    possibleStatuses: [...statuses].sort((a, b) => rank(b) - rank(a)),
    decidingQuestions: decidingKeys,
    variants: summarizeVariants(variantResults, decidingKeys),
  };
}

export function determineResult(flow: Flow): ResultWithFlow {
  const results = variants(flow).map((variant) => ({ ...variant, result: buildResult(variant.flow) }));
  const statuses = unique(results.map(({ result }) => result.status));
  const [first] = results;
  if (first === undefined || statuses.length > 1) return { result: undeterminedResult(flow, results, statuses), flow };
  if (results.length === 1) return first;
  const notes = [{ code: 'INDEPENDENT_OF_DONT_KNOW', questions: dontKnowKeys(flow) }];
  return { result: { ...first.result, notes }, flow: first.flow };
}
