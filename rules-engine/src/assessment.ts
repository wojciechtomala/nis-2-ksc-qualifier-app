import { messages, DONT_KNOW, reasonById, questionById, regimeById, statusById, constants } from './definitions.js';
import { orderedCandidates, walkThrough, type Candidate, type GroundWithOrigin, type Flow } from './flow.js';
import { asCodes } from './conditions.js';
import { determineSize } from './size.js';
import type {
  SizeCategory,
  ActivityAssessment,
  Rejection,
  VisibleQuestion,
  Regime,
  Status,
  Size,
  GroupException,
} from './types.js';

export interface EntityAssessment {
  status: Status;
  grounds: GroundWithOrigin[];
  activities: (ActivityAssessment & { status: Status; exception: GroupException })[];
  noMatches: Rejection[];
  reasons: string[];
  size: Size | null;
}

export interface Variant {
  answers: Record<string, string>;
  flow: Flow;
}

interface RegimeAssessment {
  status: Status;
  rule: string | null;
  reason: string | null;
}

const SIZE_REASONS = ['SIZE', 'GROUP_EXCEPTION'];

export function rank(status: Status): number {
  return statusById(status).rank ?? 0;
}

function highest(statuses: Status[]): Status {
  return statuses.reduce<Status>((best, status) => (rank(status) > rank(best) ? status : best), 'NOT_COVERED');
}

function assessRegime(
  regime: Regime,
  candidate: Candidate,
  category: SizeCategory | null,
  flow: Flow,
): RegimeAssessment {
  const result =
    regime.fixed ??
    (category !== null ? regime.byCategory?.[category] : undefined) ??
    regime.byAnswer?.results[asCodes(flow.answers[regime.byAnswer.question])[0] ?? ''];
  if (result === undefined) return { status: 'NOT_COVERED', rule: null, reason: null };
  return { status: result.status, rule: candidate.activity.rule ?? result.rule ?? null, reason: result.reason ?? null };
}

function candidateRegime(candidate: Candidate, flow: Flow): Regime {
  const { regime, nonEntrepreneurRegime } = candidate.activity;
  return regimeById(candidate.regime ?? (flow.answers.C1 === 'NO' ? nonEntrepreneurRegime : regime));
}

function assessCandidate(candidate: Candidate, size: Size | null, flow: Flow): EntityAssessment['activities'][number] {
  const assessment = (
    status: Status,
    rules: (string | null)[],
    reason: string | null = null,
    exception: GroupException = 'NONE',
  ) => ({
    activity: candidate.activity.id,
    status,
    reason,
    rules: [...new Set([...candidate.rules, ...rules.filter((rule) => rule !== null)])],
    exception,
  });
  if (candidate.rejection) return assessment('NOT_COVERED', [candidate.rejection.rule], candidate.rejection.reason);
  const jurisdiction = candidate.groups.includes('DIGITAL') ? flow.jurisdiction : null;
  if (jurisdiction?.country === 'OTHER_EU') return assessment('OTHER_MEMBER_STATE', [jurisdiction.rule]);
  const regime = candidateRegime(candidate, flow);
  const withGroup = assessRegime(regime, candidate, size?.established ?? null, flow);
  const rules = [jurisdiction?.rule ?? null];
  if (regime.sizeDependent && size !== null && size.own !== null) {
    const own = assessRegime(regime, candidate, size.own, flow);
    const independent = flow.answers.H9 === 'YES' || flow.answers.H10 === 'NO';
    if (independent && rank(withGroup.status) > rank(own.status)) {
      const essential = withGroup.status === 'ESSENTIAL';
      const literal = size.established === (essential ? 'LARGE' : 'MEDIUM');
      return assessment(
        own.status,
        [...rules, own.rule, essential ? 'KSC-GRUPA-K' : 'KSC-GRUPA-W'],
        own.status === 'NOT_COVERED' ? 'GROUP_EXCEPTION' : null,
        literal ? 'APPLIED' : 'UNCERTAIN',
      );
    }
  }
  return assessment(withGroup.status, [...rules, withGroup.rule], withGroup.reason);
}

function entityGroupException(activities: EntityAssessment['activities']): GroupException {
  if (activities.some(({ exception }) => exception === 'UNCERTAIN')) return 'UNCERTAIN';
  return activities.some(({ exception }) => exception === 'APPLIED') ? 'APPLIED' : 'NONE';
}

export function assessEntity(flow: Flow): EntityAssessment {
  if (flow.ending) {
    const { status, rule, reason } = flow.ending;
    const [last] = flow.questions.slice(-1);
    return {
      status,
      grounds: status === 'NOT_COVERED' ? [] : [{ question: last?.key ?? '', status, rule, origin: 'DECISION' }],
      activities: [],
      noMatches: [],
      reasons: reason === undefined ? [] : [reason],
      size: null,
    };
  }
  const size = determineSize(flow.answers);
  const activities = orderedCandidates(flow).map((candidate) => assessCandidate(candidate, size, flow));
  const status = highest([...flow.grounds, ...activities].map((assessment) => assessment.status));
  const noMatches = flow.noMatches.filter(
    ({ reason }) => activities.length === 0 || !reasonById(reason).onlyWithoutActivities,
  );
  const reasons = new Set([...activities, ...noMatches].map(({ reason }) => reason));
  return {
    status,
    grounds: flow.grounds,
    activities,
    noMatches,
    reasons: status === 'NOT_COVERED' ? messages.reasons.filter(({ id }) => reasons.has(id)).map(({ id }) => id) : [],
    size: size && { ...size, groupException: entityGroupException(activities) },
  };
}

function dontKnowQuestions(flow: Flow): VisibleQuestion[] {
  return flow.questions.filter(({ key, affectsStatus }) => affectsStatus && flow.answers[key] === DONT_KNOW);
}

export function dontKnowKeys(flow: Flow): string[] {
  return dontKnowQuestions(flow).map(({ key }) => key);
}

export function variants(flow: Flow): Variant[] {
  const questions = dontKnowQuestions(flow);
  if (questions.length === 0) return [{ answers: {}, flow }];
  let combinations: Record<string, string>[] = [{}];
  for (const { key, id } of questions) {
    const codes = questionById(id).options?.find(({ code }) => code === DONT_KNOW)?.effect?.variants ?? [];
    combinations = combinations.flatMap((combination) => codes.map((code) => ({ ...combination, [key]: code })));
  }
  return combinations.map((answers) => ({
    answers,
    flow: walkThrough({ ...flow.answers, ...answers }, flow.assessmentDate, rejectedBySize),
  }));
}

export function rejectedBySize(flow: Flow): boolean {
  if (flow.errors.size > 0 || dontKnowKeys(flow).length > constants.limits.DONT_KNOW) return false;
  const assessments = variants(flow).map((variant) => assessEntity(variant.flow));
  return (
    assessments.every(({ status }) => status === 'NOT_COVERED') &&
    assessments.some(({ activities }) =>
      activities.some(({ reason }) => reason !== null && SIZE_REASONS.includes(reason)),
    )
  );
}
