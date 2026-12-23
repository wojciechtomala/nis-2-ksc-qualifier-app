import { formatDate } from './dates.js';
import {
  definitions,
  flagById,
  categoryById,
  messages,
  authorityById,
  reasonById,
  questionById,
  ruleById,
  activityById,
  LAW_AS_OF,
  statusById,
  variantById,
  registrationById,
} from './definitions.js';
import { sectorName, describeActivity } from './options.js';
import { describeProvision, fillText } from './texts.js';
import { asCodes, isMet, type Context } from './conditions.js';
import { resultContext, isCovered, type ResultWithFlow } from './result.js';
import type {
  SizeCategory,
  Answer,
  StatusLabel,
  RuleDescription,
  VisibleQuestion,
  Report,
  DeadlineKind,
  ResultStatus,
  ConditionalText,
  Result,
} from './types.js';

const SIZE_REASONS = ['SIZE', 'GROUP_EXCEPTION'];

const statusLabel = (code: ResultStatus): StatusLabel => ({ code, label: statusById(code).label });

const categoryLabel = (category: SizeCategory) => categoryById(category).label;

function textValues({ size, deadlines, nbpRate, possibleStatuses }: Result, context: Context): Record<string, string> {
  const date = (value: Answer | null | undefined) => (typeof value === 'string' ? formatDate(value) : '');
  return {
    categoryFromData: size ? categoryLabel(size.fromData) : '',
    establishedCategory: size ? categoryLabel(size.established) : '',
    rateDate: date(nbpRate?.date),
    rate: nbpRate ? nbpRate.rate.toFixed(4).replace('.', ',') : '',
    conditionsMetDate: date(context.answers.I3),
    decisionDate: date(context.answers.B2),
    registrationDue: date(deadlines?.registrationDue),
    possibleStatuses: possibleStatuses.map((status) => statusLabel(status).label.toLowerCase()).join(' albo '),
  };
}

function obligationDeadline(result: Result, deadline: DeadlineKind | undefined): string | null {
  const { deadlines } = result;
  if (deadlines === null || deadline === undefined) return null;
  return {
    registration: deadlines.registrationDue,
    obligations: deadlines.obligationsDue,
    audit: deadlines.auditDue,
    penalties: deadlines.penaltiesFrom,
  }[deadline];
}

function answerLabels(question: VisibleQuestion | undefined, answer: Answer | undefined): string {
  const codes = asCodes(answer);
  return codes.map((code) => question?.options.find((option) => option.code === code)?.label ?? code).join(', ');
}

export function buildReport({ result, flow }: ResultWithFlow): Report {
  const context = resultContext(result, flow);
  const values = textValues(result, context);
  const cited = new Set<string>();
  const cite = (references: string[] = []): string[] => {
    references.forEach((reference) => cited.add(reference));
    return references;
  };
  const describeRule = (id: string): RuleDescription => {
    const { name, legalBasis, nis2 = null } = ruleById(id);
    return { id, name, provisions: cite(legalBasis), nis2 };
  };
  const matching = (texts: ConditionalText[]) => texts.filter(({ condition }) => isMet(condition, context));
  const render = ({ text }: { text: string }) => fillText(text, values);
  const questionText = (key: string) => flow.questions.find((question) => question.key === key)?.text ?? '';
  const status = statusById(result.status);
  const { deadlines, size } = result;

  const activities = result.activities.map((assessment) => {
    const activity = activityById(assessment.activity);
    return {
      id: activity.id,
      annex: activity.annex,
      sector: sectorName(activity.sector),
      subsector: activity.subsector ?? null,
      ...describeActivity(activity, result.assessmentDate),
      status: statusLabel(assessment.status),
      reason: assessment.reason === null ? null : reasonById(assessment.reason).message,
      rules: assessment.rules.map(describeRule),
      nis2: activity.nis2,
    };
  });

  const obligations = (audience: 'MANAGEMENT' | 'IT_COMPLIANCE') =>
    definitions.obligations.flatMap((obligation) => {
      if (!isCovered(result.status) || obligation.audience !== audience || !isMet(obligation.condition, context))
        return [];
      const [variant] = matching(obligation.variants);
      if (variant === undefined) return [];
      return [
        {
          id: obligation.id,
          title: obligation.title,
          text: render(variant),
          deadline: obligationDeadline(result, obligation.deadline),
          provisions: cite(variant.legalBasis),
          nis2: obligation.nis2 === undefined ? null : describeProvision(obligation.nis2).label,
        },
      ];
    });

  const supervisedActivities = result.activities.filter(
    ({ status: activityStatus, reason }) =>
      isCovered(activityStatus) || (result.grounds.length > 0 && reason !== null && SIZE_REASONS.includes(reason)),
  );
  const authorities = new Map<string, Set<string>>();
  const authorityIds =
    deadlines?.variant === 'DEFENCE_DECISION'
      ? ['DEFENCE']
      : supervisedActivities.map(({ activity }) => activityById(activity).authority);
  const indicated = authorityIds.map(authorityById);
  const yielding = indicated.filter(({ yields }) => yields !== undefined && isMet(yields.condition, context));
  const sectoral = indicated.filter((authority) => !yielding.includes(authority));
  const sharedLegalBasis = sectoral.length > 0 ? yielding.flatMap(({ yields }) => yields?.legalBasis ?? []) : [];
  for (const { name, legalBasis } of sectoral.length > 0 ? sectoral : indicated) {
    authorities.set(name, new Set([...(authorities.get(name) ?? []), ...cite([...legalBasis, ...sharedLegalBasis])]));
  }

  const report: Omit<Report, 'provisions'> = {
    rulesVersion: result.rulesVersion,
    lawAsOf: LAW_AS_OF,
    assessmentDate: result.assessmentDate,
    status: {
      ...statusLabel(result.status),
      message: fillText(status.message, values),
      provisions: cite(status.legalBasis),
    },
    reasons: result.reasons
      .map(reasonById)
      .map(
        ({ message, variants = [] }) => variants.find(({ condition }) => isMet(condition, context))?.text ?? message,
      ),
    notes: result.notes.map(({ code, questions }) =>
      fillText(messages.notes[code] ?? code, {
        questions: questions.map((key) => `„${questionText(key)}”`).join(', '),
      }),
    ),
    undetermined:
      result.status !== 'UNDETERMINED'
        ? null
        : {
            possibleStatuses: result.possibleStatuses.map(statusLabel),
            questions: result.decidingQuestions.map((key) => ({ key, text: questionText(key) })),
            variants: result.variants.map((variant) => ({
              answers: Object.entries(variant.answers).map(([key, code]) => ({
                key,
                text: questionText(key),
                answer: answerLabels(
                  flow.questions.find((question) => question.key === key),
                  code,
                ),
              })),
              status: statusLabel(variant.status),
            })),
          },
    grounds: result.grounds.map(({ question, status: granted, rule }) => ({
      question,
      text: questionById(question).text,
      status: statusLabel(granted),
      rule: describeRule(rule),
    })),
    activities,
    activitiesForRegistration: result.activitiesForRegistration.map(
      (id) => describeActivity(activityById(id), result.assessmentDate).label,
    ),
    size: size && {
      category: categoryLabel(size.established),
      fromData: categoryLabel(size.fromData),
      own: size.own && categoryLabel(size.own),
      twoYearRule: size.twoYearRule,
      groupException: size.groupException,
    },
    deadlines: deadlines && {
      variant: {
        name: variantById(deadlines.variant).name ?? '',
        text: render(variantById(deadlines.variant)),
        provisions: cite(variantById(deadlines.variant).legalBasis),
      },
      registration: {
        text: render(registrationById(deadlines.registration)),
        provisions: cite(registrationById(deadlines.registration).legalBasis),
      },
      penalties: {
        text: render(messages.deadlines.penalties),
        provisions: cite(messages.deadlines.penalties.legalBasis),
      },
      dates: messages.deadlines.dates.flatMap(({ id, name }) => {
        const date = deadlines[id];
        return date === null ? [] : [{ name, date, text: formatDate(date), passed: date < result.assessmentDate }];
      }),
    },
    obligations: { management: obligations('MANAGEMENT'), itCompliance: obligations('IT_COMPLIANCE') },
    annotations: result.flags.map(flagById).map(({ id, name, texts, legalBasis }) => ({
      flag: id,
      name,
      texts: matching(texts).map(render),
      provisions: cite(legalBasis),
    })),
    nextSteps: matching(messages.nextSteps).map((step) => ({ text: render(step), provisions: cite(step.legalBasis) })),
    authorities: [...authorities].map(([name, provisions]) => ({ name, provisions: [...provisions] })),
    rules: result.rules.map(describeRule),
    sources: definitions.legalActs,
    disclaimer: fillText(messages.disclaimer),
  };
  return {
    ...report,
    provisions: Object.fromEntries([...cited].map((reference) => [reference, describeProvision(reference)])),
  };
}
