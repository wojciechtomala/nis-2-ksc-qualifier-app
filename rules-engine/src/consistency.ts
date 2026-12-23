import { definitions, DONT_KNOW, type Definitions } from './definitions.js';
import { isValidDate } from './dates.js';
import { splitReference, splitAnnex, TEXT_CONSTANTS, placeholders } from './texts.js';
import type { SizeCategory, AnswerOption, Question, Regime, Effect, ConditionalText, Condition } from './types.js';

const CATEGORIES: SizeCategory[] = ['MICRO', 'SMALL', 'MEDIUM', 'LARGE'];
const RESULT_VARIABLES = [
  'categoryFromData',
  'establishedCategory',
  'rateDate',
  'rate',
  'conditionsMetDate',
  'decisionDate',
  'registrationDue',
  'possibleStatuses',
];
const VALIDATION_VARIABLES = ['range', 'decimals', 'max'];
const SURVEY_OPERATORS = [
  'always',
  'named',
  'question',
  'activity',
  'activityInGroup',
  'activityOutsideGroup',
  'categoryDiffersFrom',
  'preliminaryResult',
];
const RESULT_OPERATORS = [
  'status',
  'qualifying',
  'category',
  'reason',
  'flag',
  'registration',
  'groupException',
  'twoYearRule',
  'warning',
  'before',
];

function parts(condition: Condition): Condition[] {
  if ('all' in condition) return condition.all.flatMap(parts);
  if ('any' in condition) return condition.any.flatMap(parts);
  if ('not' in condition) return parts(condition.not);
  return [condition];
}

function duplicates(list: readonly string[]): string[] {
  return list.filter((element, index) => list.indexOf(element) !== index);
}

export function checkDefinitions(d: Definitions = definitions): string[] {
  const problems: string[] = [];
  const ensure = (satisfied: boolean, description: string) => {
    if (!satisfied) problems.push(description);
  };
  const collectIds = (list: readonly { id: string }[], name: string): Set<string> => {
    const ids = list.map(({ id }) => id);
    duplicates(ids).forEach((id) => problems.push(`${name}: powtórzony identyfikator ${id}`));
    return new Set(ids);
  };

  const questions = [...d.questions, ...d.verificationQuestions];
  const messages = d.messages;
  const known = {
    block: collectIds(d.blocks, 'bloki'),
    question: collectIds(questions, 'pytania'),
    sector: collectIds(d.sectors, 'sektory'),
    authority: collectIds(d.authorities, 'organy'),
    activity: collectIds(d.activities, 'rodzaje'),
    regime: collectIds(d.regimes, 'reżimy'),
    rule: collectIds(d.rules, 'reguły'),
    act: collectIds(d.legalActs, 'akty'),
    status: collectIds(messages.statuses, 'statusy'),
    reason: collectIds(messages.reasons, 'powody'),
    category: collectIds(messages.categories, 'kategorie'),
    flag: collectIds(messages.flags, 'flagi'),
    variant: collectIds(messages.deadlines.variants, 'warianty terminów'),
    registration: collectIds(messages.deadlines.registration, 'kody wpisu'),
    obligation: collectIds(d.obligations, 'obowiązki'),
  };
  const mustExist = (kind: keyof typeof known, id: string | undefined, place: string) =>
    ensure(id === undefined || known[kind].has(id), `${place}: nieznany element „${id}” (${kind})`);

  const questionById = new Map(questions.map((question) => [question.id, question]));
  const effects = questions.flatMap(({ options = [] }) => options.flatMap(({ effect }) => effect ?? []));
  const groups = new Set([
    ...d.activities.flatMap((activity) => activity.groups),
    ...effects.flatMap(({ group }) => group ?? []),
  ]);

  const questionCodes = (id: string): Set<string> | null => {
    const question = questionById.get(id);
    if (question === undefined || (question.type !== 'singleChoice' && question.type !== 'multipleChoice')) return null;
    const sectors = question.optionsSource === 'SECTORS' ? d.sectors.filter(({ inSurvey }) => inSurvey) : [];
    return new Set([...(question.options ?? []), ...sectors.map(({ id: code }) => ({ code }))].map(({ code }) => code));
  };

  const checkProvision = (reference: string, place: string) => {
    const { act, unit } = splitReference(reference);
    mustExist('act', act, place);
    if (act !== 'KSC') return;
    const annex = splitAnnex(unit);
    if (annex) {
      const found = d.sectors.some(
        ({ annex: annexNumber, name }) => annex.annex === `zał. ${annexNumber}` && name === annex.sector,
      );
      ensure(found, `${place}: brak sektora z odwołania „${reference}”`);
    } else if (!unit.startsWith('zał.')) {
      ensure(Boolean(d.provisions[reference]), `${place}: brak treści przepisu „${reference}”`);
    }
  };

  const checkText = (text: string, place: string, variables: readonly string[] = []) => {
    ensure(text.trim().length > 0, `${place}: pusty tekst`);
    for (const name of placeholders(text)) {
      ensure(name in TEXT_CONSTANTS || variables.includes(name), `${place}: nieznany znacznik {${name}}`);
    }
  };

  const checkCondition = (
    condition: Condition | undefined,
    place: string,
    operators: readonly string[],
    earlier?: ReadonlySet<string>,
  ) => {
    for (const part of condition ? parts(condition) : []) {
      const [operator = ''] = Object.keys(part);
      ensure(operators.includes(operator), `${place}: niedozwolony operator „${operator}”`);
      if ('question' in part) {
        mustExist('question', part.question, place);
        ensure(
          !earlier || earlier.has(part.question),
          `${place}: warunek odwołuje się do późniejszego pytania ${part.question}`,
        );
        const codes = questionCodes(part.question);
        const given = [part.equals, part.notEquals, part.contains, ...(part.oneOf ?? []), ...(part.noneOf ?? [])];
        for (const code of given) {
          if (code !== undefined)
            ensure(codes?.has(code) ?? false, `${place}: pytanie ${part.question} nie ma odpowiedzi ${code}`);
        }
        mustExist('question', part.greaterThan, place);
        if (part.olderThan !== undefined)
          ensure(part.olderThan in d.constants.periods, `${place}: nieznany okres ${part.olderThan}`);
      }
      if ('named' in part) ensure(part.named in d.conditions, `${place}: nieznany warunek ${part.named}`);
      if ('activity' in part) mustExist('activity', part.activity, place);
      if ('activityInGroup' in part)
        ensure(groups.has(part.activityInGroup), `${place}: nieznana grupa ${part.activityInGroup}`);
      if ('activityOutsideGroup' in part)
        ensure(groups.has(part.activityOutsideGroup), `${place}: nieznana grupa ${part.activityOutsideGroup}`);
      if ('categoryDiffersFrom' in part) mustExist('question', part.categoryDiffersFrom, place);
      if ('status' in part) part.status.forEach((id) => mustExist('status', id, place));
      if ('category' in part) part.category.forEach((id) => mustExist('category', id, place));
      if ('reason' in part) part.reason.forEach((id) => mustExist('reason', id, place));
      if ('flag' in part) mustExist('flag', part.flag, place);
      if ('registration' in part) part.registration.forEach((id) => mustExist('registration', id, place));
      if ('before' in part) ensure(part.before in d.constants.dates, `${place}: nieznana data ${part.before}`);
      if ('qualifying' in part) {
        mustExist('activity', part.qualifying.activity, place);
        for (const group of [part.qualifying.group, part.qualifying.outsideGroup]) {
          if (group !== undefined) ensure(groups.has(group), `${place}: nieznana grupa ${group}`);
        }
      }
    }
  };

  const checkTexts = (texts: readonly ConditionalText[], place: string) => {
    for (const { condition, text, legalBasis = [] } of texts) {
      checkCondition(condition, place, [...SURVEY_OPERATORS, ...RESULT_OPERATORS]);
      checkText(text, place, RESULT_VARIABLES);
      legalBasis.forEach((reference) => checkProvision(reference, place));
    }
  };

  const checkEffect = (effect: Effect, place: string, options: readonly AnswerOption[]) => {
    for (const element of [effect.ending, effect.rejection, effect.noMatch]) {
      mustExist('rule', element?.rule, place);
      mustExist('reason', element?.reason, place);
    }
    mustExist('rule', effect.grants?.rule, place);
    mustExist('rule', effect.jurisdiction?.rule, place);
    mustExist('regime', effect.regime, place);
    effect.activities?.forEach((id) => mustExist('activity', id, place));
    effect.rules?.forEach((id) => mustExist('rule', id, place));
    if (effect.setAnswer) {
      ensure(
        questionCodes(effect.setAnswer.question)?.has(effect.setAnswer.value) ?? false,
        `${place}: niepoprawna korekta ${effect.setAnswer.question}`,
      );
    }
    effect.variants?.forEach((code) =>
      ensure(
        code !== DONT_KNOW && options.some((option) => option.code === code),
        `${place}: nieznany wariant ${code}`,
      ),
    );
  };

  const checkQuestion = (question: Question, earlier?: ReadonlySet<string>) => {
    const place = `pytanie ${question.id}`;
    const options = question.options ?? [];
    mustExist('block', question.block, place);
    checkText(question.text, place, question.perSectorOf ? ['sector'] : []);
    checkCondition(question.condition, place, SURVEY_OPERATORS, earlier);
    mustExist('question', question.perSectorOf, place);
    mustExist('activity', question.concernsActivity, place);
    if (question.missingMessage)
      ensure(
        question.missingMessage in messages.validation.messages,
        `${place}: brak komunikatu ${question.missingMessage}`,
      );
    if (question.type === 'number') ensure(question.range !== undefined, `${place}: brak zakresu liczby`);
    if (question.type === 'singleChoice' || question.type === 'multipleChoice')
      ensure(options.length > 1 || Boolean(question.optionsSource), `${place}: za mało odpowiedzi`);
    for (const name of [question.dateRange?.from, question.dateRange?.to]) {
      ensure(
        name === undefined || name === 'ASSESSMENT_DATE' || name in d.constants.dates,
        `${place}: nieznana data ${name}`,
      );
    }
    duplicates(options.map(({ code }) => code)).forEach((code) =>
      problems.push(`${place}: powtórzona odpowiedź ${code}`),
    );
    for (const { code, label, description, effect } of options) {
      checkText(label, `${place}, odpowiedź ${code}`);
      if (description !== undefined) checkText(description, `${place}, odpowiedź ${code}`);
      if (effect) checkEffect(effect, `${place}, odpowiedź ${code}`, options);
      if (code === DONT_KNOW) {
        ensure(
          question.affectsStatus === (effect?.variants !== undefined),
          `${place}: warianty „nie wiem” niezgodne z rolą pytania`,
        );
      }
    }
    for (const { condition, value } of question.suggestions ?? []) {
      checkCondition(condition, place, SURVEY_OPERATORS, earlier);
      ensure(
        options.some(({ code }) => code === value),
        `${place}: nieznana podpowiedź ${value}`,
      );
    }
    if (question.help) {
      checkText(question.help.text, place);
      question.help.legalBasis.forEach((reference) => checkProvision(reference, place));
      question.help.rules.forEach((id) => mustExist('rule', id, place));
    }
  };

  const checkRegime = (regime: Regime) => {
    const place = `reżim ${regime.id}`;
    const { fixed, byCategory, byAnswer } = regime;
    ensure(
      [fixed, byCategory, byAnswer].filter(Boolean).length === 1,
      `${place}: potrzebny dokładnie jeden sposób oceny`,
    );
    ensure(regime.sizeDependent === (byCategory !== undefined), `${place}: niezgodna zależność od wielkości`);
    if (byCategory)
      ensure(
        CATEGORIES.every((category) => category in byCategory),
        `${place}: brak kategorii`,
      );
    if (byAnswer) {
      const codes = [...(questionCodes(byAnswer.question) ?? [])].filter((code) => code !== DONT_KNOW);
      ensure(
        codes.length > 0 && codes.every((code) => code in byAnswer.results),
        `${place}: brak wyników dla ${byAnswer.question}`,
      );
    }
    for (const result of [fixed, ...Object.values(byCategory ?? {}), ...Object.values(byAnswer?.results ?? {})]) {
      if (result === undefined) continue;
      mustExist('status', result.status, place);
      mustExist('rule', result.rule, place);
      mustExist('reason', result.reason, place);
      ensure(result.status !== 'NOT_COVERED' || result.reason !== undefined, `${place}: brak powodu`);
    }
  };

  const previous = new Set<string>();
  for (const question of d.questions) {
    checkQuestion(question, previous);
    previous.add(question.id);
  }
  d.verificationQuestions.forEach((question) => checkQuestion(question));
  Object.entries(d.conditions).forEach(([name, condition]) =>
    checkCondition(condition, `warunek ${name}`, SURVEY_OPERATORS),
  );
  d.regimes.forEach(checkRegime);

  const withoutRule = new Set(d.regimes.filter(({ fixed }) => fixed && fixed.rule === undefined).map(({ id }) => id));
  for (const activity of d.activities) {
    const place = `rodzaj ${activity.id}`;
    mustExist('sector', activity.sector, place);
    mustExist('authority', activity.authority, place);
    mustExist('regime', activity.regime, place);
    mustExist('regime', activity.nonEntrepreneurRegime, place);
    mustExist('rule', activity.rule, place);
    activity.verificationQuestions.forEach((id) => mustExist('question', id, place));
    ensure(
      activity.rule !== undefined ||
        !(withoutRule.has(activity.regime) || withoutRule.has(activity.nonEntrepreneurRegime)),
      `${place}: brak reguły statusu`,
    );
    if (activity.definition) checkProvision(activity.definition, place);
    if (activity.change)
      ensure(activity.change.from in d.constants.dates, `${place}: nieznana data ${activity.change.from}`);
    ensure(activity.label.length > 0 && activity.quote.length > 0, `${place}: brak etykiety lub cytatu`);
  }
  for (const question of d.verificationQuestions) {
    ensure(
      d.activities.some(({ verificationQuestions }) => verificationQuestions.includes(question.id)),
      `pytanie ${question.id}: nie dotyczy żadnego rodzaju`,
    );
  }
  for (const sector of d.sectors) {
    mustExist('activity', sector.directActivity, `sektor ${sector.id}`);
    ensure(
      d.activities.some((activity) => activity.sector === sector.id),
      `sektor ${sector.id}: brak rodzajów działalności`,
    );
  }
  for (const { id, legalBasis, yields } of d.authorities) {
    [...legalBasis, ...(yields?.legalBasis ?? [])].forEach((reference) => checkProvision(reference, `organ ${id}`));
    checkCondition(yields?.condition, `organ ${id}`, SURVEY_OPERATORS);
  }
  for (const { id, legalBasis, condition } of d.rules) {
    checkCondition(condition, `reguła ${id}`, [...SURVEY_OPERATORS, ...RESULT_OPERATORS]);
    legalBasis.forEach((reference) => checkProvision(reference, `reguła ${id}`));
  }

  for (const { id, condition, texts, rules, legalBasis } of messages.flags) {
    checkCondition(condition, `flaga ${id}`, [...SURVEY_OPERATORS, ...RESULT_OPERATORS]);
    checkTexts(texts, `flaga ${id}`);
    rules.forEach((rule) => mustExist('rule', rule, `flaga ${id}`));
    legalBasis.forEach((reference) => checkProvision(reference, `flaga ${id}`));
  }
  for (const { id, condition, variants } of d.obligations) {
    checkCondition(condition, `obowiązek ${id}`, [...SURVEY_OPERATORS, ...RESULT_OPERATORS]);
    checkTexts(variants, `obowiązek ${id}`);
    variants
      .slice(0, -1)
      .forEach((variant) =>
        ensure(variant.condition !== undefined, `obowiązek ${id}: wariant bez warunku przesłania następne`),
      );
  }
  checkTexts(
    messages.statuses.map(({ message: text, legalBasis }) => ({ text, legalBasis })),
    'statusy',
  );
  checkTexts(
    messages.reasons.flatMap(({ message: text, variants = [] }) => [{ text }, ...variants]),
    'powody',
  );
  checkTexts(
    [...messages.deadlines.variants, ...messages.deadlines.registration, messages.deadlines.penalties],
    'terminy',
  );
  checkTexts(messages.nextSteps, 'następne kroki');
  checkText(messages.disclaimer, 'zastrzeżenie');
  Object.entries(messages.validation.messages).forEach(([code, text]) =>
    checkText(text, `walidacja ${code}`, VALIDATION_VARIABLES),
  );
  Object.entries(messages.notes).forEach(([code, text]) => checkText(text, `uwaga ${code}`, ['questions']));
  for (const { code, question, condition, message } of messages.validation.consistency) {
    mustExist('question', question, `spójność ${code}`);
    checkCondition(condition, `spójność ${code}`, SURVEY_OPERATORS);
    checkText(message, `spójność ${code}`);
  }

  Object.entries(d.constants.dates).forEach(([name, date]) =>
    ensure(isValidDate(date), `stała ${name}: niepoprawna data`),
  );
  ensure(isValidDate(d.constants.LAW_AS_OF), 'stała LAW_AS_OF: niepoprawna data');
  const { MICRO, SMALL, MEDIUM } = d.constants.sizeThresholds;
  for (const field of ['headcountBelow', 'turnoverUpTo', 'balanceSheetUpTo'] as const) {
    ensure(MICRO[field] < SMALL[field] && SMALL[field] < MEDIUM[field], `progi wielkości: ${field} nie rośnie`);
  }
  return problems;
}
