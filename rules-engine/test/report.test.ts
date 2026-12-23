import { describe, expect, it } from 'vitest';
import { figures, activityAnswers, assessment } from './helpers.js';
import { TEST_CASES } from './test-cases.js';
import { assess, examples, surveyState, type Answers, type Report } from '../src/index.js';

const MEDIUM = figures([120, 25, 20]);
const LARGE = figures([600, 120, 90]);

const report = (answers: Answers, date?: string) => assessment(answers, date).report;
const obligationIds = ({ obligations: { management, itCompliance } }: Report) =>
  [...management, ...itCompliance].map(({ id }) => id);
const obligation = ({ obligations: { management, itCompliance } }: Report, wanted: string) =>
  [...management, ...itCompliance].find(({ id }) => id === wanted);
const annotation = ({ annotations }: Report, wanted: string) => annotations.find(({ flag }) => flag === wanted);

function collectReferences(value: unknown, key = ''): string[] {
  if (key === 'provisions' && Array.isArray(value)) return value as string[];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([name, element]) => collectReferences(element, name));
}

describe('każdy raport', () => {
  const cases: [string, Answers][] = [
    ...TEST_CASES.map(({ id, answers }): [string, Answers] => [id, answers]),
    ...examples.map(({ id, answers }): [string, Answers] => [id, answers]),
  ];

  it.each(cases)('%s: ma wypełnione teksty i komplet przepisów', (_, answers) => {
    const { result, report: output } = assessment(answers);
    expect(JSON.stringify(output)).not.toMatch(/\{\w+\}|undefined|NaN|r\.\./);
    expect(new Set(collectReferences(output))).toEqual(new Set(Object.keys(output.provisions)));
    expect(JSON.parse(JSON.stringify(output))).toEqual(output);
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    expect(output.rules.length).toBeGreaterThan(0);
    expect(output.annotations.every(({ texts }) => texts.length > 0)).toBe(true);
    if (result.status === 'NOT_COVERED') expect(output.reasons.length).toBeGreaterThan(0);
    expect(obligationIds(output).length > 0).toBe(result.deadlines !== null);
  });
});

describe('przykłady pokazowe', () => {
  it.each(examples)('$name → $status', ({ answers, assessmentDate, status }) => {
    const state = surveyState(answers, assessmentDate);
    expect(state.errors).toEqual([]);
    expect(state.answers).toEqual(answers);
    expect(assess(answers, assessmentDate).result?.status).toBe(status);
  });
});

describe('obowiązki w raporcie', () => {
  it('regularny audyt dotyczy tylko podmiotu kluczowego', () => {
    expect(obligation(report({ ...activityAnswers('Z1.EN.8'), ...LARGE }), 'AUDIT')).toMatchObject({
      deadline: '2028-04-03',
      text: expect.stringContaining('co najmniej raz na 3 lata'),
    });
    expect(obligation(report({ ...activityAnswers('Z2.PR.5'), ...MEDIUM }), 'AUDIT')).toMatchObject({
      deadline: null,
      text: expect.stringContaining('nie jest obowiązkowy'),
    });
  });

  it('kary i nadzór zależą od statusu', () => {
    const essential = report({ ...activityAnswers('Z1.EN.8'), ...LARGE });
    expect(obligation(essential, 'ENTITY_PENALTY')?.text).toContain('10\u00a0000\u00a0000 euro albo do 2%');
    expect(obligation(essential, 'SUPERVISION')?.text).toContain('prewencyjny i następczy');
    const important = report({ ...activityAnswers('Z2.PR.5'), ...MEDIUM });
    expect(obligation(important, 'ENTITY_PENALTY')?.text).toContain('7\u00a0000\u00a0000 euro albo do 1,4%');
    expect(obligation(important, 'SUPERVISION')?.text).toContain('następczy');
    expect(obligation(important, 'SUPERVISION')?.text).not.toContain('prewencyjny i');
  });

  it('w podmiocie wyłącznie publicznym kara kierownika jest niższa', () => {
    const office = { C1: 'NO', C2: 'MUNICIPALITY', D4: 'MUNICIPAL_OFFICE', D5: 'AT_LEAST_50' };
    expect(obligation(report({ ...office, F1: ['NONE'] }), 'MANAGER_PENALTY')?.text).toContain('100%');
    expect(obligation(report({ ...office, ...activityAnswers('Z1.WO.1') }), 'MANAGER_PENALTY')?.text).toContain('300%');
    expect(obligation(report({ ...activityAnswers('Z1.EN.8'), ...LARGE }), 'MANAGER_PENALTY')?.text).toContain('300%');
  });

  it('ważny podmiot publiczny ma uproszczony system według załącznika nr 4', () => {
    const school = report({ C1: 'NO', C2: 'MUNICIPALITY', D4: 'MUNICIPAL_BUDGETARY_UNIT', F1: ['NONE'] });
    expect(obligation(school, 'ISMS')?.text).toContain('załącznik');
    expect(school.provisions['KSC art. 8 ust. 3']?.quote ?? school.provisions['KSC art. 8 ust. 2']?.quote).toBeTruthy();
  });

  it('bank stosuje DORA, a w pozostałej działalności także ustawę', () => {
    const bank = report({ ...activityAnswers('Z1.FIN.2'), ...LARGE });
    expect(annotation(bank, 'DORA')?.texts.join(' ')).toContain('DORA');
    expect(obligation(bank, 'INCIDENTS')?.text ?? '').toContain('DORA');
    const bankWithCloud = report({ ...activityAnswers('Z1.FIN.2', 'Z1.IC.4'), ...LARGE });
    expect(annotation(bankWithCloud, 'DORA')?.texts.join(' ')).toContain('Pozostała działalność');
  });

  it('terminy obowiązków są takie jak terminy podmiotu', () => {
    const { result, report: output } = assessment({ ...activityAnswers('Z1.EN.8'), ...LARGE });
    expect(obligation(output, 'REGISTER')?.deadline).toBe(result.deadlines?.registrationDue);
    expect(obligation(output, 'ISMS')?.deadline).toBe(result.deadlines?.obligationsDue);
    expect(obligation(output, 'AUDIT')?.deadline).toBe(result.deadlines?.auditDue);
    expect(obligation(output, 'ENTITY_PENALTY')?.deadline).toBe(result.deadlines?.penaltiesFrom);
    expect(output.deadlines?.dates.map(({ date, passed }) => [date, passed])).toEqual([
      ['2026-10-03', true],
      ['2027-04-03', false],
      ['2028-04-03', false],
      ['2028-04-03', false],
    ]);
  });
});

describe('treść raportu', () => {
  it('cytuje przepis i pozycję załącznika', () => {
    const output = report({ ...activityAnswers('Z1.WO.1'), ...LARGE });
    expect(output.activities[0]).toMatchObject({ annex: 1, sector: 'Zaopatrzenie w wodę pitną i jej dystrybucja' });
    expect(output.activities[0]?.quote).toContain('Podmiot dostarczający wodę');
    expect(output.provisions['KSC art. 5 ust. 1 pkt 1']).toMatchObject({
      act: 'KSC',
      label: expect.stringContaining('art. 5 ust. 1 pkt 1'),
    });
    expect(output.provisions['KSC art. 5 ust. 1 pkt 1']?.quote).toContain('załącznik');
  });

  it('wskazuje organ właściwy dla sektora', () => {
    expect(report({ ...activityAnswers('Z1.FIN.2'), ...LARGE }).authorities.map(({ name }) => name)).toEqual([
      'Komisja Nadzoru Finansowego',
    ]);
    expect(report({ A1: 'DEFENCE_UNIT', A2: 'DECISION_IMPORTANT' }).authorities.map(({ name }) => name)).toEqual([
      'Minister Obrony Narodowej',
    ]);
    expect(report({ ...activityAnswers('Z2.PR.5'), ...figures([20, 3, 2]) }).authorities).toEqual([]);
  });

  it('organ sektora zastępuje organ sektora publicznego, ale nie w samorządzie', () => {
    const unit = { C1: 'NO', F1: ['NONE'] };
    const healthcareUnit = { ...unit, H11: 'FROM_50_TO_249' };
    expect(report({ ...healthcareUnit, C2: 'STATE', D1: 'HEALTHCARE_BUDGETARY_UNIT' }).authorities).toEqual([
      { name: 'minister właściwy do spraw zdrowia', provisions: ['KSC art. 41 pkt 5', 'KSC art. 41a ust. 4'] },
    ]);
    expect(report({ ...unit, C2: 'STATE', D1: 'BUDGETARY_UNIT' }).authorities).toEqual([
      { name: 'minister właściwy do spraw informatyzacji', provisions: ['KSC art. 41a ust. 1'] },
    ]);
    expect(
      report({ ...healthcareUnit, C2: 'MUNICIPALITY', D4: 'HEALTHCARE_BUDGETARY_UNIT' }).authorities.map(
        ({ name }) => name,
      ),
    ).toEqual(['minister właściwy do spraw zdrowia', 'minister właściwy do spraw informatyzacji']);
  });

  it('przy decyzji podaje organ sektora także wtedy, gdy działalność odpadła przez wielkość', () => {
    const output = report({
      B1: 'DECISION_7L_IMPORTANT',
      B2: '2026-09-01',
      ...activityAnswers('Z2.ZY.1'),
      ...figures([40, 9, 6]),
    });
    expect(output.authorities).toHaveLength(1);
    expect(output.grounds).toEqual([
      expect.objectContaining({ question: 'B1', status: { code: 'IMPORTANT', label: 'Podmiot ważny' } }),
    ]);
    expect(output.activitiesForRegistration).toEqual([]);
  });

  it('przeliczenie walut podaje datę i kurs', () => {
    const output = report({ ...activityAnswers('Z2.PR.5'), H2: 'PLN', H4: 120, H5: 1e8, H6: 8e7, H7: 4.2267 });
    expect(annotation(output, 'NBP_RATE')?.texts[0]).toContain('31 grudnia 2025 r.: 4,2267 zł za euro');
  });

  it('zasada dwóch lat nazywa obie kategorie', () => {
    const output = report({ ...activityAnswers('Z2.PR.5'), ...MEDIUM, H12: 'SMALL', H12a: 'SMALL' });
    expect(annotation(output, 'TWO_PERIODS')?.texts[0]).toContain('„średni przedsiębiorca”');
    expect(output.size).toMatchObject({ category: 'mały przedsiębiorca', fromData: 'średni przedsiębiorca' });
  });

  it('wynik negatywny opisuje powód właściwy dla pierwszego pytania', () => {
    expect(report({ A1: 'SPECIAL_SERVICE' }).reasons).toEqual(['Ustawa nie obejmuje służb specjalnych.']);
    expect(report({ A1: 'DEFENCE_UNIT', A2: 'NONE' }).reasons[0]).toContain('Ministrowi Obrony Narodowej');
  });
});
