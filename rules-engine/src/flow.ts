import { dateConstant, definitions, messages, DONT_KNOW, questionById, activityById } from './definitions.js';
import { sectorName, questionOptions, describeActivity, surveySectors } from './options.js';
import { fillText } from './texts.js';
import { checkValue, issue } from './validation.js';
import { asCodes, isMet, type Context } from './conditions.js';
import { categoryFromData } from './size.js';
import type {
  Ending,
  Correction,
  Jurisdiction,
  Rejection,
  Answers,
  AnswerOption,
  Ground,
  Question,
  VisibleQuestion,
  Activity,
  Effect,
  Origin,
  ValidationIssue,
} from './types.js';

export interface Candidate {
  activity: Activity;
  groups: string[];
  regime: string | null;
  rules: string[];
  rejection: Rejection | null;
}

export interface Flow {
  assessmentDate: string;
  questions: VisibleQuestion[];
  answers: Answers;
  errors: Map<string, ValidationIssue>;
  warnings: ValidationIssue[];
  corrections: Correction[];
  ending: Ending | null;
  grounds: GroundWithOrigin[];
  candidates: Map<string, Candidate>;
  jurisdiction: Jurisdiction | null;
  noMatches: Rejection[];
}

export type GroundWithOrigin = Ground & { origin: Origin };

export type PreliminaryCheck = (flow: Flow) => boolean;

interface QuestionContext {
  sector?: string;
  candidate?: Candidate;
}

const activityQuestionsEnd = definitions.questions.findLastIndex((question) => question.block === 'F') + 1;

export function orderedCandidates(flow: Flow): Candidate[] {
  return definitions.activities.flatMap(({ id }) => flow.candidates.get(id) ?? []);
}

export function activeCandidates(flow: Flow): Candidate[] {
  return orderedCandidates(flow).filter((candidate) => candidate.rejection === null);
}

export function flowContext(flow: Flow, preliminaryCheck: PreliminaryCheck = () => false): Context {
  return {
    assessmentDate: flow.assessmentDate,
    answers: flow.answers,
    activities: activeCandidates(flow).map(({ activity, groups }) => ({ id: activity.id, groups })),
    categoryFromData: categoryFromData(flow.answers),
    rejectedBySize: () => preliminaryCheck(flow),
    warnings: flow.warnings.map(({ code }) => code),
    result: null,
  };
}

function rangeLimit(name: string | undefined, assessmentDate: string): string | null {
  if (name === undefined) return null;
  return name === 'ASSESSMENT_DATE' ? assessmentDate : dateConstant(name);
}

function concernedActivities(flow: Flow, question: Question, candidate: Candidate | undefined): string[] {
  if (candidate === undefined) return [];
  const concerned = question.perActivity
    ? [candidate]
    : activeCandidates(flow).filter(({ activity }) => activity.verificationQuestions.includes(question.id));
  return concerned.map(({ activity }) => describeActivity(activity, flow.assessmentDate).label);
}

function showQuestion(
  flow: Flow,
  question: Question,
  key: string,
  options: AnswerOption[],
  context: Context,
  { sector, candidate }: QuestionContext,
): VisibleQuestion {
  const visible: VisibleQuestion = {
    key,
    id: question.id,
    block: question.block,
    type: question.type,
    text: fillText(question.text, sector === undefined ? {} : { sector: sectorName(sector) }),
    concerns: concernedActivities(flow, question, candidate),
    required: question.required,
    affectsStatus: question.affectsStatus,
    persistent: question.persistent,
    localOnly: question.localOnly ?? false,
    options: options.map(({ effect, exclusive = false, ...option }) => ({
      ...option,
      label: fillText(option.label),
      exclusive,
    })),
    range: question.range ?? null,
    dateRange: question.dateRange
      ? {
          from: rangeLimit(question.dateRange.from, flow.assessmentDate),
          to: rangeLimit(question.dateRange.to, flow.assessmentDate),
        }
      : null,
    maxLength: question.maxLength ?? null,
    suggestion: question.suggestions?.find(({ condition }) => isMet(condition, context))?.value ?? null,
    help: question.help ? { ...question.help, text: fillText(question.help.text) } : null,
  };
  flow.questions.push(visible);
  return visible;
}

function acceptAnswer(flow: Flow, question: Question, visible: VisibleQuestion, rawAnswers: Answers): void {
  const result = checkValue(visible, Object.hasOwn(rawAnswers, visible.key) ? rawAnswers[visible.key] : undefined);
  if (result === null) {
    const code = question.missingMessage ?? (question.type === 'confirmation' ? 'V-16' : 'V-01');
    if (question.required) flow.errors.set(visible.key, issue(visible.key, code));
  } else if ('error' in result) {
    flow.errors.set(visible.key, result.error);
  } else {
    flow.answers[visible.key] = result.value;
  }
}

function addActivities(flow: Flow, { activities = [], rules = [] }: Effect): void {
  activities.forEach((id, index) => {
    const candidate = flow.candidates.get(id) ?? {
      activity: activityById(id),
      groups: [...activityById(id).groups],
      regime: null,
      rules: [],
      rejection: null,
    };
    if (index === 0) candidate.rules = [...new Set([...candidate.rules, ...rules])];
    flow.candidates.set(id, candidate);
  });
}

function correctAnswer(flow: Flow, question: string, value: string): void {
  const previous = flow.answers[question];
  if (previous === value) return;
  const { message } = issue(question, 'V-07');
  flow.answers[question] = value;
  flow.corrections.push({ question, from: previous ?? null, to: value, message });
  if (previous === undefined) {
    if (flow.errors.get(question)?.code === 'V-01') flow.errors.delete(question);
  } else if (previous !== DONT_KNOW) {
    flow.warnings.push({ question, code: 'V-07', message });
  }
}

function applyEffects(flow: Flow, key: string, options: AnswerOption[], candidate: Candidate | undefined): void {
  const selected = options.filter(({ code }) => asCodes(flow.answers[key]).includes(code));
  const variants = selected[0]?.effect?.variants;
  if (variants) {
    for (const { code, effect } of options) if (effect && variants.includes(code)) addActivities(flow, effect);
    return;
  }
  const rejections = selected.map(({ effect }) => effect?.rejection ?? null);
  if (candidate && rejections.length > 0 && rejections.every((rejection) => rejection !== null))
    candidate.rejection = rejections[0] ?? null;
  for (const { effect } of selected) {
    if (effect === undefined) continue;
    if (effect.ending) flow.ending = effect.ending;
    if (effect.grants) flow.grounds.push({ question: key, ...effect.grants });
    if (effect.jurisdiction) flow.jurisdiction = effect.jurisdiction;
    if (effect.noMatch) flow.noMatches.push(effect.noMatch);
    if (effect.setAnswer) correctAnswer(flow, effect.setAnswer.question, effect.setAnswer.value);
    if (effect.activities) addActivities(flow, effect);
    else if (effect.rules && candidate) candidate.rules.push(...effect.rules);
    if (effect.regime && candidate) candidate.regime = effect.regime;
    if (effect.group && candidate) candidate.groups.push(effect.group);
  }
}

function askQuestion(
  flow: Flow,
  rawAnswers: Answers,
  question: Question,
  key: string,
  context: Context,
  questionContext: QuestionContext = {},
): void {
  const options = questionOptions(question, questionContext.sector ?? null, flow.assessmentDate);
  if (!flow.questions.some((visible) => visible.key === key)) {
    acceptAnswer(flow, question, showQuestion(flow, question, key, options, context, questionContext), rawAnswers);
  }
  const candidate =
    questionContext.candidate ??
    (question.concernsActivity ? flow.candidates.get(question.concernsActivity) : undefined);
  applyEffects(flow, key, options, candidate);
}

function askVerificationQuestions(flow: Flow, rawAnswers: Answers): void {
  const visited = new Set<string>();
  for (;;) {
    const candidate = activeCandidates(flow).find(({ activity }) => !visited.has(activity.id));
    if (candidate === undefined) return;
    visited.add(candidate.activity.id);
    for (const id of candidate.activity.verificationQuestions) {
      const question = questionById(id);
      askQuestion(
        flow,
        rawAnswers,
        question,
        question.perActivity ? `${id}.${candidate.activity.id}` : id,
        flowContext(flow),
        { candidate },
      );
      if (candidate.rejection) break;
    }
  }
}

function checkConsistency(flow: Flow): void {
  const context = flowContext(flow);
  for (const { code, question, condition, message } of messages.validation.consistency) {
    if (isMet(condition, context)) flow.warnings.push({ question, code, message: fillText(message) });
  }
}

export function walkThrough(rawAnswers: Answers, assessmentDate: string, preliminaryCheck: PreliminaryCheck): Flow {
  const flow: Flow = {
    assessmentDate,
    questions: [],
    answers: {},
    errors: new Map(),
    warnings: [],
    corrections: [],
    ending: null,
    grounds: [],
    candidates: new Map(),
    jurisdiction: null,
    noMatches: [],
  };
  definitions.questions.forEach((question, index) => {
    if (flow.ending) return;
    if (index === activityQuestionsEnd) askVerificationQuestions(flow, rawAnswers);
    const context = flowContext(flow, preliminaryCheck);
    if (!isMet(question.condition, context)) return;
    if (question.perSectorOf === undefined) return askQuestion(flow, rawAnswers, question, question.id, context);
    const selected = asCodes(flow.answers[question.perSectorOf]);
    for (const { id, directActivity } of surveySectors) {
      if (selected.includes(id) && directActivity === undefined)
        askQuestion(flow, rawAnswers, question, `${question.id}.${id}`, context, { sector: id });
    }
  });
  checkConsistency(flow);
  return flow;
}
