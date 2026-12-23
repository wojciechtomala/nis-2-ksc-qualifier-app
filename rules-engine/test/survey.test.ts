import { describe, expect, it } from 'vitest';
import { figures, ASSESSMENT_DATE, activityAnswers, codes, completeSurvey, visibleKeys } from './helpers.js';
import { definitions, answersToSend, answersToSave, assess, surveyState, type Answers } from '../src/index.js';

const MACHINERY = { ...activityAnswers('Z2.PR.5'), ...figures([120, 25, 20]) };

const errors = (answers: unknown, date = ASSESSMENT_DATE) => codes(surveyState(answers, date).errors);
const fieldErrors = (field: string, value: unknown) => {
  const { answers } = completeSurvey(MACHINERY);
  return surveyState({ ...answers, [field]: value }, ASSESSMENT_DATE).errors.map(({ question, code, message }) => [
    question,
    code,
    message,
  ]);
};

describe('przebieg ankiety', () => {
  it('na początku pokazuje tylko metryczkę i pytanie o wyłączenia', () => {
    const state = surveyState({}, ASSESSMENT_DATE);
    expect(visibleKeys(state)).toEqual(['S1', 'S2', 'S3', 'A1']);
    expect(codes(state.errors)).toEqual(['S3:V-16', 'A1:V-01']);
    expect(state.complete).toBe(false);
  });

  it('po wyborze „żadne z powyższych” odsłania kolejne bloki', () => {
    expect(visibleKeys(surveyState({ S3: true, A1: 'NONE_OF_THESE' }, ASSESSMENT_DATE))).toEqual([
      'S1',
      'S2',
      'S3',
      'A1',
      'B1',
      'B3',
      'B4',
      'C1',
      'C2',
    ]);
  });

  it('zadaje pytania w kolejności bloków', () => {
    const blocks = completeSurvey(MACHINERY).questions.map(({ block }) => block);
    const order = definitions.blocks.map(({ id }) => id);
    expect(blocks).toEqual([...blocks].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    expect(new Set(blocks)).toEqual(new Set(['S', 'A', 'B', 'C', 'E', 'F', 'H', 'I']));
  });

  it('odpowiedzi o rodzajach działalności zależą od wybranego sektora', () => {
    const state = surveyState({ S3: true, A1: 'NONE_OF_THESE', C2: 'NO', E1: 'PL', F1: ['PR', 'ZY'] }, ASSESSMENT_DATE);
    const question = state.questions.find(({ key }) => key === 'F2.PR');
    expect(question?.text).toContain('Produkcja');
    expect(question?.options.at(-1)).toMatchObject({ code: 'NONE_IN_SECTOR', exclusive: true });
    expect(question?.options.slice(0, -1).every(({ code }) => code.startsWith('Z2.PR.'))).toBe(true);
    expect(visibleKeys(state)).not.toContain('F2.ZY');
    expect(visibleKeys(state)).toContain('F3.FOOD');
  });

  it('usuwa odpowiedzi na pytania, które przestały być widoczne', () => {
    const { answers } = completeSurvey(MACHINERY);
    const state = surveyState({ ...answers, A1: 'SPECIAL_SERVICE' }, ASSESSMENT_DATE);
    expect(state.answers).toEqual({ S3: true, A1: 'SPECIAL_SERVICE' });
    expect(state).toMatchObject({ complete: true, endedEarly: true, errors: [] });
  });

  it.each<[string, Answers]>([
    ['jednostka gminy, gdy właścicielem nie jest gmina', { D4: 'MUNICIPAL_OFFICE' }],
    ['działalność firmy zagranicznej, gdy siedziba jest w Polsce', { E2: 'NONE' }],
    ['kurs, gdy kwoty podano w euro', { H7: 4.3 }],
    ['dane własne, gdy podmiot nie należy do grupy', { H8a: 5, H8b: 1, H8c: 1, H9: 'YES' }],
    ['pytanie kontrolne o rodzaj, którego nie wybrano', { 'F3.FOOD': 'NO' }],
    ['data decyzji, gdy decyzji nie ma', { B2: '2026-09-01' }],
  ])('pomija ukryte pytanie: %s', (_, hidden) => {
    const { answers } = completeSurvey(MACHINERY);
    const state = surveyState({ ...answers, ...hidden }, ASSESSMENT_DATE);
    expect(state.answers).toEqual(answers);
    expect(state.errors).toEqual([]);
    expect(visibleKeys(state)).not.toContain(Object.keys(hidden)[0]);
  });

  it('pyta o poprzedni rok tylko wtedy, gdy kategoria się zmieniła', () => {
    expect(visibleKeys(completeSurvey({ ...MACHINERY, H12: 'MEDIUM' }))).not.toContain('H12a');
    expect(visibleKeys(completeSurvey({ ...MACHINERY, H12: 'SMALL', H12a: 'SMALL' }))).toContain('H12a');
  });

  it('podaje kategorię wielkości, gdy są już wszystkie kwoty', () => {
    expect(completeSurvey(MACHINERY).categoryFromData).toBe('MEDIUM');
    expect(
      surveyState({ ...completeSurvey(MACHINERY).answers, H6: undefined }, ASSESSMENT_DATE).categoryFromData,
    ).toBeNull();
  });

  it('podpowiada odpowiedź na podstawie wcześniejszych', () => {
    const suggestions = completeSurvey({ ...activityAnswers('Z1.FIN.2'), ...figures([300, 80, 60]) }).questions.filter(
      ({ suggestion }) => suggestion !== null,
    );
    expect(suggestions.map(({ key, suggestion }) => [key, suggestion])).toContainEqual(['I1', 'YES']);
  });
});

describe('walidacja odpowiedzi', () => {
  it.each<[string, unknown, string]>([
    ['H4', -1, 'V-03'],
    ['H4', '20', 'V-03'],
    ['H4', Number.NaN, 'V-03'],
    ['H4', Number.POSITIVE_INFINITY, 'V-03'],
    ['H4', 20.123, 'V-03'],
    ['H5', -0.01, 'V-03'],
    ['H5', [], 'V-01'],
    ['H5', null, 'V-01'],
    ['H3', '2026-02-30', 'V-04'],
    ['H3', '2027-01-01', 'V-04'],
    ['H3', 20251231, 'V-04'],
    ['A1', 'OTHER', 'V-02'],
    ['C1', ['YES'], 'V-02'],
    ['F1', 'PR', 'V-02'],
    ['F1', ['PR', 'PR'], 'V-02'],
    ['F1', ['PR', 'UNKNOWN'], 'V-02'],
    ['F1', ['PR', 'NONE'], 'V-06'],
    ['F1', [], 'V-01'],
    ['F2.PR', ['Z2.PR.5', 'NONE_IN_SECTOR'], 'V-06'],
    ['F2.PR', ['Z1.EN.8'], 'V-02'],
    ['S1', 'x'.repeat(10_000), 'V-15'],
    ['S1', 5, 'V-02'],
    ['S3', false, 'V-16'],
    ['S3', 'tak', 'V-02'],
  ])('pole %s z wartością %j → %s', (field, value, code) => {
    const [first] = fieldErrors(field, value);
    expect(first?.slice(0, 2)).toEqual([field, code]);
    expect(first?.[2]).not.toMatch(/[{}]/);
  });

  it('komunikat o liczbie podaje dozwolony zakres', () => {
    expect(fieldErrors('H4', -1)[0]?.[2]).toMatch(/^Podaj liczbę od 0 do .+ Dozwolone miejsca po przecinku: \d\.$/);
  });

  it('własne komunikaty mają data decyzji, kurs, data spełnienia warunków i poprzedni rok', () => {
    expect(codes(completeSurvey({ B1: 'DECISION_7L_IMPORTANT', ...MACHINERY }).errors)).toEqual(['B2:V-08']);
    expect(codes(completeSurvey({ ...MACHINERY, H2: 'PLN' }).errors)).toEqual(['H7:V-09']);
    expect(codes(completeSurvey({ ...MACHINERY, I2: 'AFTER_AMENDMENT' }).errors)).toEqual(['I3:V-11']);
    expect(codes(completeSurvey({ ...MACHINERY, H12: 'SMALL' }).errors)).toEqual(['H12a:V-14']);
  });

  it('data spełnienia warunków musi przypadać po wejściu nowelizacji i nie później niż w dniu oceny', () => {
    const errorsForDate = (I3: string) => codes(completeSurvey({ ...MACHINERY, I2: 'AFTER_AMENDMENT', I3 }).errors);
    expect(errorsForDate('2026-04-03')).toEqual(['I3:V-04']);
    expect(errorsForDate('2026-04-04')).toEqual([]);
    expect(errorsForDate('2026-12-21')).toEqual([]);
    expect(errorsForDate('2026-12-22')).toEqual(['I3:V-04']);
  });

  it('porządkuje odpowiedzi wielokrotne według katalogu', () => {
    expect(completeSurvey({ ...activityAnswers('Z2.ZY.1', 'Z2.PO.1'), ...figures([260, 55, 40]) }).answers.F1).toEqual([
      'PO',
      'ZY',
    ]);
  });
});

describe('niepoprawne dane wejściowe', () => {
  it.each([null, undefined, 'text', 5, true, [], [1, 2]])('odpowiedzi %j nie powodują awarii', (value) => {
    expect(errors(value)).toContain('-:V-02');
    expect(assess(value, ASSESSMENT_DATE)).toMatchObject({ result: null, report: null });
  });

  it.each(['2026-04-02', '2026-02-30', '', 'dziś', '1'.repeat(1000)])('data oceny „%s” jest odrzucana', (date) => {
    const state = surveyState(completeSurvey(MACHINERY).answers, date);
    expect(codes(state.errors)).toEqual(['assessmentDate:V-04']);
    expect(state.questions).toEqual([]);
    expect(assess(completeSurvey(MACHINERY).answers, date).result).toBeNull();
  });

  it('data oceny innego typu też nie powoduje awarii', () => {
    for (const date of [null, undefined, 5, {}, []]) {
      expect(codes(surveyState({}, date as unknown as string).errors)).toEqual(['assessmentDate:V-04']);
    }
  });

  it('odrzuca nieznane klucze, także te znane JavaScriptowi', () => {
    const { answers } = completeSurvey(MACHINERY);
    const malicious = JSON.parse(
      '{"__proto__":{"A1":"SPECIAL_SERVICE"},"constructor":"x","toString":1,"F2.XX":["Z1.EN.8"],"H99":1}',
    ) as object;
    expect(codes(surveyState({ ...answers, ...malicious }, ASSESSMENT_DATE).errors)).toEqual(
      expect.arrayContaining(['constructor:V-02', 'toString:V-02', 'F2.XX:V-02', 'H99:V-02']),
    );
    expect(codes(surveyState(malicious, ASSESSMENT_DATE).errors)).toContain('__proto__:V-02');
    expect(visibleKeys(surveyState(malicious, ASSESSMENT_DATE))).toEqual(['S1', 'S2', 'S3', 'A1']);
  });

  it('nie zmienia przekazanego obiektu', () => {
    const { answers } = completeSurvey({ ...MACHINERY, C1: 'YES' });
    const frozen: Answers = Object.freeze({ ...answers, C2: 'MUNICIPALITY', D4: 'MUNICIPAL_BUDGETARY_UNIT' });
    expect(() => surveyState(frozen, ASSESSMENT_DATE)).not.toThrow();
    expect(frozen.C1).toBe('YES');
  });
});

describe('prywatność', () => {
  const answers: Answers = {
    ...completeSurvey({ ...MACHINERY, S1: 'Firma Testowa', H2: 'PLN', H7: 4.3, H12: 'SMALL', H12a: 'MEDIUM' }).answers,
    S2: 'Dział IT',
  };

  it('nazwa i rola zostają w przeglądarce', () => {
    const sent = answersToSend(answers);
    expect(
      Object.keys(answers)
        .filter((key) => !(key in sent))
        .sort(),
    ).toEqual(['S1', 'S2']);
  });

  it('do zapisywanego pliku nie trafiają nazwa, liczby ani kategorie z poprzednich lat', () => {
    const saved = answersToSave({ ...answers, H8a: 1, H8b: 1, H8c: 1 });
    expect(Object.keys(saved).filter((key) => key.startsWith('H'))).toEqual(['H1', 'H2', 'H3']);
    expect(saved).not.toHaveProperty('S1');
    expect(saved).not.toHaveProperty('S2');
    expect(saved).toHaveProperty(['F2.PR']);
  });
});
