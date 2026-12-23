import { dateConstant, periodConstant } from './definitions.js';
import { addMonths } from './dates.js';
import type { EntityAssessment } from './assessment.js';
import type { Flow } from './flow.js';
import type { RegistrationCode, Answer, Deadlines, DeadlineVariant } from './types.js';

interface Timeline {
  variant: DeadlineVariant;
  from: string | null;
  obligationsDue: string | null;
  auditDue: string | null;
}

const asDate = (answer: Answer | undefined) => (typeof answer === 'string' ? answer : null);

export function standaloneActivities(assessment: EntityAssessment): EntityAssessment['activities'] {
  return assessment.activities.filter(({ rules }) => !assessment.grounds.some(({ rule }) => rules.includes(rule)));
}

function countedFromDay(variant: DeadlineVariant, from: string | null, essential: boolean): Timeline {
  return {
    variant,
    from,
    obligationsDue: from && addMonths(from, periodConstant('OBLIGATIONS_MONTHS')),
    auditDue: from && essential ? addMonths(from, periodConstant('AUDIT_MONTHS')) : null,
  };
}

function timelines({ answers, grounds }: Flow, assessment: EntityAssessment): Timeline[] {
  const statuses = (origin: string) => grounds.filter((ground) => ground.origin === origin).map(({ status }) => status);
  const decisions = statuses('DECISION');
  const statutory = [...statuses('STATUTE'), ...standaloneActivities(assessment).map(({ status }) => status)];
  const essential = statutory.includes('ESSENTIAL');
  const result: Timeline[] = [];
  if (decisions.length > 0)
    result.push(countedFromDay('DECISION', asDate(answers.B2), decisions.includes('ESSENTIAL')));
  if (statuses('OES').length > 0)
    result.push({ variant: 'OES', from: null, obligationsDue: dateConstant('OBLIGATIONS_DUE'), auditDue: null });
  if (essential || statutory.includes('IMPORTANT')) {
    if (answers.I2 === 'AFTER_AMENDMENT') result.push(countedFromDay('LATER', asDate(answers.I3), essential));
    else if (answers.I2 === 'BEFORE_AMENDMENT') {
      result.push({
        variant: 'FROM_START',
        from: null,
        obligationsDue: dateConstant('OBLIGATIONS_DUE'),
        auditDue: essential ? dateConstant('ESSENTIAL_AUDIT_DUE') : null,
      });
    } else result.push({ variant: 'UNKNOWN', from: null, obligationsDue: null, auditDue: null });
  }
  return result;
}

function earliest(dates: (string | null)[]): string | null {
  return dates.filter((date) => date !== null).sort()[0] ?? null;
}

function registration(
  { answers, grounds, assessmentDate }: Flow,
  exOfficio: boolean,
): { registration: RegistrationCode; registrationDue: string | null } {
  const dueBy = (deadline: string | null, onTime: RegistrationCode, overdue: RegistrationCode) => ({
    registration: deadline !== null && deadline < assessmentDate ? overdue : onTime,
    registrationDue: deadline,
  });
  const afterMonths = (from: string | null, periodName: string) => from && addMonths(from, periodConstant(periodName));
  if (answers.I5 === 'REGISTERED' || answers.I5 === 'APPLICATION_SUBMITTED')
    return { registration: answers.I5, registrationDue: null };
  if (grounds.some(({ origin }) => origin === 'DECISION')) {
    return dueBy(afterMonths(asDate(answers.B2), 'DATA_COMPLETION_MONTHS'), 'BY_DECISION', 'BY_DECISION_OVERDUE');
  }
  if (exOfficio || answers.I4 === 'YES') return { registration: 'EX_OFFICIO', registrationDue: null };
  if (answers.I2 === 'AFTER_AMENDMENT') {
    return dueBy(afterMonths(asDate(answers.I3), 'APPLICATION_MONTHS'), 'APPLICATION', 'APPLICATION_OVERDUE');
  }
  return answers.I2 === 'BEFORE_AMENDMENT'
    ? dueBy(dateConstant('SELF_REGISTRATION_DUE'), 'SELF_REGISTRATION_ON_TIME', 'SELF_REGISTRATION_OVERDUE')
    : { registration: 'UNKNOWN', registrationDue: null };
}

export function determineDeadlines(flow: Flow, assessment: EntityAssessment, exOfficio: boolean): Deadlines | null {
  if (assessment.status !== 'ESSENTIAL' && assessment.status !== 'IMPORTANT') return null;
  const penaltiesFrom = dateConstant('PENALTIES_FROM');
  if (flow.ending) {
    return {
      variant: 'DEFENCE_DECISION',
      registration: 'PER_DEFENCE_DECISION',
      countedFrom: null,
      registrationDue: null,
      obligationsDue: null,
      auditDue: null,
      penaltiesFrom,
    };
  }
  const all = timelines(flow, assessment);
  const oes = all.some(({ variant }) => variant === 'OES');
  const obligationsDue = earliest(all.map((timeline) => timeline.obligationsDue));
  const main =
    (oes ? undefined : all.find(({ variant }) => variant === 'UNKNOWN')) ??
    all.find((timeline) => timeline.obligationsDue === obligationsDue);
  if (main === undefined) return null;
  return {
    variant: main.variant,
    countedFrom: main.from,
    obligationsDue: main.obligationsDue,
    auditDue: oes || main.variant === 'UNKNOWN' ? null : earliest(all.map((timeline) => timeline.auditDue)),
    penaltiesFrom,
    ...registration(flow, exOfficio),
  };
}
