import { describe, expect, it } from 'vitest';
import { figures, ASSESSMENT_DATE, activityAnswers, codes, assessment, completeSurvey } from './helpers.js';
import { assess } from '../src/index.js';

const WATERWORKS = { C1: 'DONT_KNOW', ...activityAnswers('Z1.WO.1'), ...figures([30, 3, 2]) };

describe('odpowiedź „nie wiem”', () => {
  it('daje wynik nierozstrzygnięty z pytaniem, od którego zależy status', () => {
    const { result, report } = assessment(WATERWORKS);
    expect(result).toMatchObject({
      status: 'UNDETERMINED',
      possibleStatuses: ['ESSENTIAL', 'NOT_COVERED'],
      decidingQuestions: ['C1'],
      variants: [
        { answers: { C1: 'YES' }, status: 'NOT_COVERED' },
        { answers: { C1: 'NO' }, status: 'ESSENTIAL' },
      ],
      deadlines: null,
      reasons: [],
    });
    expect(report.undetermined?.variants.map(({ answers, status }) => [answers[0]?.answer, status.label])).toEqual([
      ['Tak', 'Nie podlega ustawie'],
      ['Nie', 'Podmiot kluczowy'],
    ]);
    expect(report.obligations).toEqual({ management: [], itCompliance: [] });
  });

  it('każdy wariant zgadza się z oceną po wpisaniu tej odpowiedzi', () => {
    const { state, result } = assessment(WATERWORKS);
    for (const { answers, status } of result.variants) {
      const completed = completeSurvey({ ...state.answers, ...answers });
      expect(assess(completed.answers, ASSESSMENT_DATE).result?.status).toBe(status);
    }
  });

  it('gdy status nie zależy od odpowiedzi, podaje go z uwagą', () => {
    const { result, report } = assessment({
      B3: 'DONT_KNOW',
      ...activityAnswers('Z1.EN.8'),
      ...figures([600, 120, 90]),
    });
    expect(result).toMatchObject({
      status: 'ESSENTIAL',
      possibleStatuses: ['ESSENTIAL'],
      variants: [],
      decidingQuestions: [],
      notes: [{ code: 'INDEPENDENT_OF_DONT_KNOW', questions: ['B3'] }],
    });
    expect(result.deadlines?.variant).toBe('FROM_START');
    expect(report.notes[0]).toContain('„Czy przed 3 kwietnia 2026 r. podmiot był operatorem usługi kluczowej');
  });

  it('wskazuje tylko pytania, które naprawdę zmieniają status', () => {
    const { result } = assessment({ ...WATERWORKS, B4: 'DONT_KNOW' });
    expect(result.decidingQuestions).toEqual(['B4', 'C1']);
    expect(result.variants).toHaveLength(4);
    const irrelevant = assessment({
      C1: 'DONT_KNOW',
      ...activityAnswers('Z1.WO.1', 'Z1.IC.2'),
      'F3.WATER': 'DONT_KNOW',
      ...figures([5, 0.5, 0.4]),
    });
    expect(irrelevant.result.status).toBe('ESSENTIAL');
    expect(irrelevant.result.notes[0]?.questions).toEqual(['C1', 'F3.WATER']);
  });

  it('rozważa każdy możliwy skutek decyzji organu', () => {
    const { result } = assessment({ B1: 'DONT_KNOW', ...activityAnswers('Z2.PR.5'), ...figures([20, 3, 2]) });
    expect(result.possibleStatuses).toEqual(['ESSENTIAL', 'IMPORTANT', 'NOT_COVERED']);
    expect(result.variants.map(({ answers }) => answers.B1)).toEqual([
      'NONE',
      'DECISION_7L_IMPORTANT',
      'DECISION_7L_ESSENTIAL',
      'DECISION_7M',
    ]);
  });

  it('brak wiedzy o etatach w urzędzie gminy rozstrzyga między podmiotem kluczowym a ważnym', () => {
    const { result } = assessment({
      C1: 'NO',
      C2: 'MUNICIPALITY',
      D4: 'MUNICIPAL_OFFICE',
      D5: 'DONT_KNOW',
      F1: ['NONE'],
    });
    expect(result.possibleStatuses).toEqual(['ESSENTIAL', 'IMPORTANT']);
    expect(result.flags).toEqual(['EX_OFFICIO_REGISTRATION']);
  });

  it('brak wiedzy o poprzednim roku też zostawia wynik otwarty', () => {
    const { result } = assessment({
      ...activityAnswers('Z2.PR.5'),
      ...figures([120, 25, 20]),
      H12: 'SMALL',
      H12a: 'DONT_KNOW',
    });
    expect(result.status).toBe('UNDETERMINED');
    expect(result.decidingQuestions).toEqual(['H12a']);
    expect(Object.fromEntries(result.variants.map(({ answers, status }) => [answers.H12a, status]))).toEqual({
      MICRO: 'NOT_COVERED',
      SMALL: 'NOT_COVERED',
      MEDIUM: 'IMPORTANT',
      LARGE: 'IMPORTANT',
    });
  });

  it('przyjmuje najwyżej cztery takie odpowiedzi w pytaniach o status', () => {
    const four = { ...WATERWORKS, B1: 'DONT_KNOW', B3: 'DONT_KNOW', B4: 'DONT_KNOW' };
    expect(completeSurvey(four).complete).toBe(true);
    const five = completeSurvey({ ...four, 'F3.WATER': 'DONT_KNOW' });
    expect(five.dontKnow).toEqual({ count: 5, limit: 4 });
    expect(codes(five.errors)).toEqual(['-:V-05']);
    expect(assess(five.answers, ASSESSMENT_DATE).result).toBeNull();
  });

  it('nie liczy „nie wiem” w pytaniach, które nie wpływają na status', () => {
    const state = completeSurvey({
      ...WATERWORKS,
      B1: 'DONT_KNOW',
      B3: 'DONT_KNOW',
      B4: 'DONT_KNOW',
      I1: 'DONT_KNOW',
      I2: 'DONT_KNOW',
      I4: 'DONT_KNOW',
    });
    expect(state.dontKnow.count).toBe(4);
    expect(state.complete).toBe(true);
  });
});
