import { ASSESSMENT_DATE } from './helpers.js';
import { DONT_KNOW, surveyState, type Answer, type Answers, type VisibleQuestion } from '../src/index.js';

const AMOUNTS = [
  0, 400_000, 2_000_000, 2_000_000.01, 9_000_000, 10_000_000, 30_000_000, 43_000_000, 50_000_000, 50_000_000.01,
  900_000_000,
];
const HEADCOUNTS = [0, 9.9, 10, 49, 49.9, 50, 249, 250, 5000];
const DATES = ['2025-12-31', '2026-03-31', '2026-05-31', '2026-08-31', '2026-12-01'];
const FREQUENT: Record<string, [code: string, share: number]> = {
  A1: ['NONE_OF_THESE', 0.96],
  B1: ['NONE', 0.8],
  B3: ['NO', 0.8],
  B4: ['NO', 0.8],
  C2: ['NO', 0.6],
  E2: ['CROSS_BORDER', 0.7],
  H1: ['NO', 0.6],
  H12: ['SAME', 0.6],
};

type Random = () => number;

function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: Random, list: readonly T[]): T {
  const element = list[Math.floor(random() * list.length)];
  if (element === undefined) throw new Error('Pusta lista');
  return element;
}

function randomAnswer({ key, type, options, dateRange }: VisibleQuestion, random: Random, dontKnow: boolean): Answer {
  const choices = options.filter(({ code }) => code !== DONT_KNOW);
  const frequent = FREQUENT[key];
  switch (type) {
    case 'confirmation':
      return true;
    case 'text':
      return 'Podmiot Testowy';
    case 'date':
      return pick(
        random,
        DATES.filter((date) => date >= (dateRange?.from ?? date) && date <= (dateRange?.to ?? date)),
      );
    case 'number':
      if (key === 'H7') return 4.2267;
      return pick(random, key === 'H4' || key === 'H8a' ? HEADCOUNTS : AMOUNTS);
    case 'singleChoice':
      if (dontKnow && choices.length < options.length && random() < 0.4) return DONT_KNOW;
      return frequent && random() < frequent[1] ? frequent[0] : pick(random, choices).code;
    case 'multipleChoice': {
      const regular = choices.filter(({ exclusive }) => !exclusive);
      const exclusiveOptions = choices.filter(({ exclusive }) => exclusive);
      if (exclusiveOptions.length > 0 && random() < 0.08) return [pick(random, exclusiveOptions).code];
      return [...new Set([pick(random, regular).code, pick(random, regular).code])];
    }
  }
}

export function randomSurvey(seed: number, withDontKnow: boolean): Answers {
  const random = createRandom(seed);
  const answers: Answers = {};
  let unknownCount = 0;
  for (;;) {
    const state = surveyState(answers, ASSESSMENT_DATE);
    const missing = state.questions.filter(({ key, required }) => required && !(key in state.answers));
    if (missing.length === 0) return state.answers;
    for (const question of missing) {
      const value = randomAnswer(question, random, withDontKnow && unknownCount < 3);
      if (value === DONT_KNOW && question.affectsStatus) unknownCount += 1;
      answers[question.key] = value;
    }
  }
}
