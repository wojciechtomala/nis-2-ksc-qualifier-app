import legalActsJson from './data/legal-acts.json' with { type: 'json' };
import obligationsJson from './data/obligations.json' with { type: 'json' };
import provisionsJson from './data/provisions.json' with { type: 'json' };
import examplesJson from './data/examples.json' with { type: 'json' };
import verificationQuestionsJson from './data/verification-questions.json' with { type: 'json' };
import questionsJson from './data/questions.json' with { type: 'json' };
import rulesJson from './data/rules.json' with { type: 'json' };
import regimesJson from './data/regimes.json' with { type: 'json' };
import activitiesJson from './data/activities.json' with { type: 'json' };
import sectorsJson from './data/sectors.json' with { type: 'json' };
import constantsJson from './data/constants.json' with { type: 'json' };
import messagesJson from './data/messages.json' with { type: 'json' };
import type {
  LegalAct,
  Block,
  Messages,
  Obligation,
  Authority,
  Example,
  Question,
  Rule,
  Regime,
  Activity,
  Sector,
  Constants,
  Condition,
} from './types.js';

export interface Definitions {
  constants: Constants;
  blocks: Block[];
  conditions: Record<string, Condition>;
  questions: Question[];
  verificationQuestions: Question[];
  sectors: Sector[];
  authorities: Authority[];
  activities: Activity[];
  regimes: Regime[];
  rules: Rule[];
  messages: Messages;
  obligations: Obligation[];
  legalActs: LegalAct[];
  provisions: Record<string, string>;
}

export const definitions = {
  constants: constantsJson,
  blocks: questionsJson.blocks,
  conditions: questionsJson.conditions,
  questions: questionsJson.questions,
  verificationQuestions: verificationQuestionsJson,
  sectors: sectorsJson.sectors,
  authorities: sectorsJson.authorities,
  activities: activitiesJson,
  regimes: regimesJson,
  rules: rulesJson,
  messages: messagesJson,
  obligations: obligationsJson,
  legalActs: legalActsJson,
  provisions: provisionsJson,
} as unknown as Definitions;

export const examples = examplesJson as unknown as Example[];

export const DONT_KNOW = 'DONT_KNOW';
export const { constants, messages } = definitions;
export const RULES_VERSION = constants.RULES_VERSION;
export const LAW_AS_OF = constants.LAW_AS_OF;

function indexById<T extends { id: string }>(list: readonly T[], name: string): (id: string) => T {
  const byId = new Map(list.map((element) => [element.id, element]));
  return (id) => {
    const element = byId.get(id);
    if (element === undefined) throw new Error(`Brak definicji: ${name} ${id}`);
    return element;
  };
}

export const activityById = indexById(definitions.activities, 'rodzaj');
export const sectorById = indexById(definitions.sectors, 'sektor');
export const authorityById = indexById(definitions.authorities, 'organ');
export const regimeById = indexById(definitions.regimes, 'reżim');
export const ruleById = indexById(definitions.rules, 'reguła');
export const legalActById = indexById(definitions.legalActs, 'akt');
export const questionById = indexById([...definitions.questions, ...definitions.verificationQuestions], 'pytanie');
export const flagById = indexById(messages.flags, 'flaga');
export const statusById = indexById(messages.statuses, 'status');
export const reasonById = indexById(messages.reasons, 'powód');
export const categoryById = indexById(messages.categories, 'kategoria');
export const variantById = indexById(messages.deadlines.variants, 'wariant terminów');
export const registrationById = indexById(messages.deadlines.registration, 'kod wpisu');

export function dateConstant(name: string): string {
  const date = constants.dates[name];
  if (date === undefined) throw new Error(`Brak daty: ${name}`);
  return date;
}

export function periodConstant(name: string): number {
  const count = constants.periods[name];
  if (count === undefined) throw new Error(`Brak okresu: ${name}`);
  return count;
}
