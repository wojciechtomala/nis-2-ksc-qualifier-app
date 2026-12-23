import { describe, expect, it } from 'vitest';
import { randomSurvey } from './random.js';
import { ASSESSMENT_DATE, codes, visibleKeys } from './helpers.js';
import { definitions, assess, surveyState, type Answers, type ResultStatus, type Result } from '../src/index.js';

const RANK: Record<ResultStatus, number> = {
  NOT_COVERED: 0,
  OTHER_MEMBER_STATE: 1,
  UNDETERMINED: 0,
  IMPORTANT: 2,
  ESSENTIAL: 3,
};

const surveys = (count: number, withDontKnow: boolean) =>
  Array.from({ length: count }, (_, index) => ({
    seed: `ziarno ${index + 1}`,
    answers: randomSurvey(index + 1, withDontKnow),
  }));

const CERTAIN = surveys(400, false);
const UNCERTAIN = surveys(300, true);

function resultFor(answers: Answers): Result {
  const { result, errors } = assess(answers, ASSESSMENT_DATE);
  if (result === null) throw new Error(codes(errors).join(', '));
  return result;
}

describe('własności dla losowych ankiet', () => {
  it('kompletna ankieta zawsze daje wynik i czytelny raport', () => {
    const encountered = new Set<ResultStatus>();
    for (const { seed, answers } of [...CERTAIN, ...UNCERTAIN]) {
      const { errors, result, report } = assess(answers, ASSESSMENT_DATE);
      expect(errors, seed).toEqual([]);
      if (result === null || report === null) throw new Error(`Brak wyniku: ${seed}`);
      expect(JSON.stringify(report), seed).not.toMatch(/\{\w+\}|undefined|NaN/);
      expect(result.deadlines !== null, seed).toBe(result.status === 'ESSENTIAL' || result.status === 'IMPORTANT');
      if (result.status === 'NOT_COVERED') expect(report.reasons.length, seed).toBeGreaterThan(0);
      encountered.add(result.status);
    }
    expect([...encountered].sort()).toEqual([
      'ESSENTIAL',
      'IMPORTANT',
      'NOT_COVERED',
      'OTHER_MEMBER_STATE',
      'UNDETERMINED',
    ]);
  });

  it('oczyszczenie odpowiedzi jest stabilne', () => {
    for (const { seed, answers } of [...CERTAIN, ...UNCERTAIN]) {
      const state = surveyState(answers, ASSESSMENT_DATE);
      expect(state.answers, seed).toEqual(answers);
      expect(
        Object.keys(answers).every((key) => visibleKeys(state).includes(key)),
        seed,
      ).toBe(true);
    }
  });

  it('status podmiotu to najwyższy status z podstaw i rodzajów działalności', () => {
    for (const { seed, answers } of CERTAIN) {
      const result = resultFor(answers);
      const highest = Math.max(0, ...[...result.grounds, ...result.activities].map(({ status }) => RANK[status]));
      expect(RANK[result.status], seed).toBe(highest);
    }
  });

  it('dodatkowa działalność nie obniża statusu', () => {
    const changed = CERTAIN.flatMap(({ seed, answers }) => {
      const { F1 } = answers;
      if (!Array.isArray(F1) || F1.includes('NONE') || F1.includes('PR')) return [];
      const result = assess({ ...answers, F1: [...F1, 'PR'], 'F2.PR': ['Z2.PR.5'] }, ASSESSMENT_DATE).result;
      return result ? [{ seed, before: resultFor(answers), after: result }] : [];
    });
    for (const { seed, before, after } of changed)
      expect(RANK[after.status], seed).toBeGreaterThanOrEqual(RANK[before.status]);
    expect(changed.length).toBeGreaterThan(100);
  });

  it('większe zatrudnienie i kwoty nie obniżają statusu', () => {
    const examined = CERTAIN.filter(({ answers: { H1, H12 } }) => H1 === 'NO' && H12 === 'SAME');
    for (const { seed, answers } of examined) {
      const ranks = [
        [5, 5e5],
        [20, 5e6],
        [100, 2e7],
        [900, 9e8],
      ].map(
        ([headcount = 0, amount = 0]) =>
          RANK[resultFor({ ...answers, H2: 'EUR', H4: headcount, H5: amount, H6: amount, J1: ['NONE'] }).status],
      );
      expect(ranks, seed).toEqual([...ranks].sort((a, b) => a - b));
    }
    expect(examined.length).toBeGreaterThan(50);
  });

  it('wariant „nie wiem” zgadza się z oceną po wstawieniu odpowiedzi', () => {
    let checked = 0;
    for (const { seed, answers } of UNCERTAIN) {
      for (const variant of resultFor(answers).variants) {
        const { result, errors } = assess({ ...answers, ...variant.answers }, ASSESSMENT_DATE);
        if (result === null) {
          expect(['B2:V-08', 'J1:V-01'], seed).toEqual(expect.arrayContaining(codes(errors)));
        } else {
          expect(result.status, seed).toBe(variant.status);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('każdy rodzaj działalności można wybrać i ocenić', () => {
    const selectable = definitions.sectors.filter(({ inSurvey }) => inSurvey);
    for (const { id: sector, directActivity } of selectable) {
      for (const { id } of definitions.activities.filter((activity) => activity.sector === sector)) {
        const state = surveyState(
          {
            S3: true,
            A1: 'NONE_OF_THESE',
            B1: 'NONE',
            B3: 'NO',
            B4: 'NO',
            C1: 'YES',
            C2: 'NO',
            E1: 'PL',
            F1: [sector],
            ...(directActivity === undefined && { [`F2.${sector}`]: [id] }),
          },
          ASSESSMENT_DATE,
        );
        expect(
          codes(state.errors).filter((code) => code.endsWith('V-02')),
          id,
        ).toEqual([]);
        expect(visibleKeys(state), id).toContain('H4');
      }
    }
  });
});
