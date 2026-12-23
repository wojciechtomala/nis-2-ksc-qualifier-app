import { describe, expect, it } from 'vitest';
import {
  figures,
  ASSESSMENT_DATE,
  activityAnswers,
  codes,
  assessment,
  completeSurvey,
  visibleKeys,
} from './helpers.js';
import { assess, type Answers, type ResultStatus } from '../src/index.js';

const statuses = (answers: Answers) => {
  const { result } = assessment(answers);
  return Object.fromEntries(result.activities.map(({ activity, status }) => [activity, status]));
};

describe('sektor publiczny', () => {
  it('państwowa jednostka budżetowa prowadząca działalność leczniczą jest kluczowa także przy małym zatrudnieniu', () => {
    const answers = { C1: 'NO', C2: 'STATE', D1: 'HEALTHCARE_BUDGETARY_UNIT', F1: ['NONE'], H11: 'BELOW_50' };
    expect(assessment(answers).result.status).toBe('ESSENTIAL');
    expect(statuses(answers)).toEqual({ 'Z1.PU.1b': 'ESSENTIAL', 'Z1.ZD.1': 'NOT_COVERED' });
  });

  it('gminna jednostka budżetowa prowadząca działalność leczniczą łączy obie podstawy', () => {
    const answers = {
      C1: 'NO',
      C2: 'MUNICIPALITY',
      D4: 'HEALTHCARE_BUDGETARY_UNIT',
      F1: ['NONE'],
      H11: 'AT_LEAST_250',
    };
    expect(assessment(answers).result.status).toBe('ESSENTIAL');
    expect(statuses(answers)).toEqual({ 'Z1.ZD.1': 'ESSENTIAL', 'Z2.PU.1': 'IMPORTANT' });
  });

  it('samorządowa jednostka bez systemów informacyjnych nie jest podmiotem ważnym', () => {
    const { result } = assessment({
      C1: 'NO',
      C2: 'MUNICIPALITY',
      D4: 'MUNICIPAL_BUDGETARY_UNIT',
      D6: 'NO',
      F1: ['NONE'],
    });
    expect(result).toMatchObject({ status: 'NOT_COVERED', reasons: ['PUBLIC_WITHOUT_IT_SYSTEMS'] });
    expect(result.rules).toContain('KSC-WYL-Z10');
  });

  it.each(['MARSHAL_OFFICE', 'VOIVODESHIP_BUDGETARY_UNIT'])('jednostka województwa %s jest kluczowa', (D2) => {
    expect(assessment({ C1: 'NO', C2: 'VOIVODESHIP', D2, F1: ['NONE'] }).result.status).toBe('ESSENTIAL');
  });

  it.each([
    'EDUCATION',
    'FOSTER_CARE',
    'SOCIAL_ASSISTANCE',
    'VOIVODESHIP_LABOUR_OFFICE',
    'LANDSCAPE_PARK',
    'SHARED_SERVICE_UNIT',
    'LOCAL_CULTURAL_INSTITUTION',
    'MUNICIPAL_COMPANY',
  ])('jednostka województwa %s jest co najwyżej ważna', (D2) => {
    expect(assessment({ C2: 'VOIVODESHIP', D2, F1: ['NONE'] }).result.status).toBe('IMPORTANT');
  });

  it('jednostki z katalogu nie pyta o siedzibę ani usługi cyfrowe', () => {
    const state = completeSurvey({ C1: 'NO', C2: 'STATE', D1: 'BUDGETARY_UNIT', ...activityAnswers('Z1.IC.5') });
    expect(visibleKeys(state)).not.toContain('E1');
    expect(visibleKeys(state)).not.toContain('G1');
  });

  it('jednostkę spoza katalogu ocenia tak jak inne podmioty', () => {
    const state = completeSurvey({
      C2: 'MUNICIPALITY',
      D4: 'OTHER',
      ...activityAnswers('Z2.PR.5'),
      ...figures([120, 25, 20]),
    });
    expect(visibleKeys(state)).toContain('E1');
    expect(assessment(state.answers).result.status).toBe('IMPORTANT');
  });

  it('poprawia odpowiedź o przedsiębiorcy, gdy jednostka nie ma osobowości prawnej', () => {
    const { state, result } = assessment({
      C1: 'YES',
      C2: 'MUNICIPALITY',
      D4: 'MUNICIPAL_BUDGETARY_UNIT',
      ...activityAnswers('Z1.WO.1'),
    });
    expect(state.answers.C1).toBe('NO');
    expect(state.corrections).toEqual([expect.objectContaining({ question: 'C1', from: 'YES', to: 'NO' })]);
    expect(codes(state.warnings)).toEqual(['C1:V-07']);
    expect(result).toMatchObject({ status: 'ESSENTIAL', flags: ['EX_OFFICIO_REGISTRATION'] });
    expect(assess({ ...state.answers, C1: 'YES' }, ASSESSMENT_DATE).result).toMatchObject({
      status: 'ESSENTIAL',
      flags: ['EX_OFFICIO_REGISTRATION', 'INCONSISTENCY'],
    });
  });

  it('uzupełnia odpowiedź o przedsiębiorcy bez ostrzeżenia, gdy jej brakowało', () => {
    const state = completeSurvey({ C1: 'DONT_KNOW', C2: 'STATE', D1: 'PUBLIC_AUTHORITY', F1: ['NONE'] });
    expect(state.answers.C1).toBe('NO');
    expect(state.corrections).toHaveLength(1);
    expect(state.warnings).toEqual([]);
    expect(state.dontKnow.count).toBe(0);
  });
});

describe('podmioty niebędące przedsiębiorcami', () => {
  it.each<[string, ResultStatus, string]>([
    ['Z1.WO.1', 'ESSENTIAL', 'KSC-K-4g'],
    ['Z2.ZY.1', 'IMPORTANT', 'KSC-W-7'],
    ['Z2.BA.2', 'IMPORTANT', 'KSC-W-7'],
  ])('%s bez względu na wielkość → %s (%s)', (activity, status, rule) => {
    const { state, result } = assessment({ C1: 'NO', ...activityAnswers(activity) });
    expect(result.status).toBe(status);
    expect(result.rules).toContain(rule);
    expect(visibleKeys(state)).not.toContain('H4');
  });

  it.each(['Z2.PR.5', 'Z1.ZD.15'])('pozycja %s, zastrzeżona dla przedsiębiorców, go nie obejmuje', (activity) => {
    const { result } = assessment({ C1: 'NO', ...activityAnswers(activity) });
    expect(result).toMatchObject({ status: 'NOT_COVERED', reasons: ['ENTREPRENEUR_ONLY'] });
    expect(result.rules).toContain('KSC-PRZEDSIEBIORCA');
  });

  it('jednostkę systemu ratownictwa ocenia według zatrudnienia, jak podmiot leczniczy', () => {
    expect(assessment({ C1: 'NO', ...activityAnswers('Z1.ZD.8'), H11: 'AT_LEAST_250' }).result.status).toBe(
      'ESSENTIAL',
    );
    expect(assessment({ C1: 'NO', ...activityAnswers('Z1.ZD.8'), H11: 'FROM_50_TO_249' }).result.status).toBe(
      'IMPORTANT',
    );
    expect(assessment({ C1: 'NO', ...activityAnswers('Z1.ZD.8'), H11: 'BELOW_50' }).result.status).toBe('NOT_COVERED');
  });
});

describe('pytania kontrolne', () => {
  it('o koncesję pyta tylko tam, gdzie wymaga jej załącznik', () => {
    const keys = visibleKeys(completeSurvey(activityAnswers('Z1.EN.1', 'Z1.EN.10', 'Z1.EN.24')));
    expect(keys).toContain('F3.CONCESSION.Z1.EN.1');
    expect(keys).not.toContain('F3.CONCESSION.Z1.EN.10');
    expect(keys).toContain('F3.CONCESSION_REQUIRED.Z1.EN.24');
    expect(keys).not.toContain('F3.CONCESSION.Z1.EN.24');
  });

  it('odpowiedź o koncesji dotyczy osobno każdej działalności', () => {
    const answers = {
      ...activityAnswers('Z1.EN.6', 'Z1.EN.15'),
      'F3.CONCESSION.Z1.EN.6': 'NO',
      'F3.CONCESSION.Z1.EN.15': 'YES',
      ...figures([120, 30, 25]),
    };
    expect(statuses(answers)).toEqual({ 'Z1.EN.6': 'NOT_COVERED', 'Z1.EN.15': 'IMPORTANT' });
  });

  it('sieć CDN będąca komunikacją elektroniczną przechodzi do telekomunikacji', () => {
    const { state, result } = assessment({ ...activityAnswers('Z1.IC.6'), 'F3.CDN': 'YES', ...figures([20, 3, 2]) });
    expect(visibleKeys(state)).toContain('F3.ELECTRONIC_COMMS');
    expect(statuses(state.answers)).toEqual({ 'Z1.IC.6': 'NOT_COVERED', 'Z1.IC.9': 'IMPORTANT' });
    expect(result.activitiesForRegistration).toEqual(['Z1.IC.9']);
  });

  it('serwer DNS używany tylko na własne potrzeby nie wystarcza, ale obok publicznego nie przeszkadza', () => {
    expect(assessment({ ...activityAnswers('Z1.IC.2'), 'F3.DNS': ['OWN_USE', 'ROOT'] }).result.status).toBe(
      'NOT_COVERED',
    );
    expect(
      assessment({
        ...activityAnswers('Z1.IC.2'),
        'F3.DNS': ['PUBLIC_RECURSIVE', 'OWN_USE'],
        ...figures([5, 0.5, 0.4]),
      }).result.status,
    ).toBe('ESSENTIAL');
  });

  it('inwestor jądrowy bez zezwolenia na eksploatację może być objęty jako inwestor', () => {
    const { state, result } = assessment({
      ...activityAnswers('Z1.EN.37'),
      'F3.NUCLEAR_OPERATOR': 'NO',
      'F3.NUCLEAR_INVESTOR': 'YES',
      ...figures([30, 5, 40]),
    });
    expect(visibleKeys(state)).toContain('F3.NUCLEAR_INVESTOR');
    expect(result.status).toBe('IMPORTANT');
    expect(result.rules).toContain('KSC-W-5');
  });

  it('komunikator internetowy jest komunikacją elektroniczną, ale nie trafia do wykazu z urzędu', () => {
    const { result } = assessment({ ...activityAnswers('Z1.IC.9'), 'F3.TELECOM': 'NO', ...figures([20, 3, 2]) });
    expect(result.status).toBe('IMPORTANT');
    expect(result.flags).not.toContain('EX_OFFICIO_REGISTRATION');
    expect(result.deadlines?.registration).toBe('SELF_REGISTRATION_OVERDUE');
  });

  it('wyrób krytyczny zmienia pozycję z załącznika nr 2 na pozycję z załącznika nr 1', () => {
    const answers = { ...activityAnswers('Z2.PR.1'), ...figures([300, 80, 60]) };
    expect(assessment({ ...answers, 'F3.CRITICAL_DEVICE.Z2.PR.1': 'NO' }).result.status).toBe('IMPORTANT');
    expect(assessment({ ...answers, 'F3.CRITICAL_DEVICE.Z2.PR.1': 'YES' }).result.status).toBe('ESSENTIAL');
  });

  it('o podstawową działalność w odpadach pyta raz dla wszystkich rodzajów', () => {
    const keys = visibleKeys(completeSurvey(activityAnswers('Z2.OD.1', 'Z2.OD.2')));
    expect(keys.filter((key) => key === 'F3.WASTE_MAIN_ACTIVITY')).toHaveLength(1);
    expect(keys).toEqual(expect.arrayContaining(['F3.WASTE_BDO.Z2.OD.1', 'F3.WASTE_BDO.Z2.OD.2']));
  });
});

describe('terytorium', () => {
  it('telekomunikacja podlega w Polsce także wtedy, gdy główna jednostka jest za granicą', () => {
    const { result } = assessment({
      E1: 'OTHER_EU',
      E2: 'CROSS_BORDER',
      ...activityAnswers('Z1.IC.4', 'Z1.IC.9'),
      G1: 'OTHER_EU',
      ...figures([300, 80, 60]),
    });
    expect(result.status).toBe('ESSENTIAL');
    expect(result.activities.map(({ status }) => status)).toEqual(['OTHER_MEMBER_STATE', 'ESSENTIAL']);
    expect(result.rules).toEqual(expect.arrayContaining(['KSC-TER-2', 'KSC-TER-3']));
  });

  it('usługi zaufania i rejestracja domen też podlegają regułom terytorialnym', () => {
    const { result } = assessment({
      E1: 'OTHER_EU',
      E2: 'BRANCH',
      ...activityAnswers('Z1.IC.8'),
      G1: 'OTHER_EU',
      ...figures([20, 3, 2]),
    });
    expect(result.status).toBe('OTHER_MEMBER_STATE');
  });

  it('dostawca spoza Unii bez przedstawiciela podlega w Polsce', () => {
    const { result, report } = assessment({
      E1: 'OUTSIDE_EU',
      E2: 'CROSS_BORDER',
      ...activityAnswers('Z1.IC.4'),
      G1: 'OUTSIDE_EU_OR_UNCLEAR',
      G2: 'UNCLEAR',
      G3: 'NONE_IN_EU',
      G4: 'NONE',
      ...figures([800, 300, 200]),
    });
    expect(result.status).toBe('ESSENTIAL');
    expect(result.flags).toContain('REPRESENTATIVE');
    expect(report.annotations.find(({ flag }) => flag === 'REPRESENTATIVE')?.texts[0]).toContain(
      'musi wyznaczyć przedstawiciela',
    );
  });

  it.each([
    [{ G1: 'OUTSIDE_EU_OR_UNCLEAR', G2: 'OTHER_EU' }, 'OTHER_MEMBER_STATE'],
    [{ G1: 'OUTSIDE_EU_OR_UNCLEAR', G2: 'UNCLEAR', G3: 'PL' }, 'ESSENTIAL'],
    [{ G1: 'OUTSIDE_EU_OR_UNCLEAR', G2: 'UNCLEAR', G3: 'NONE_IN_EU', G4: 'OTHER_EU' }, 'OTHER_MEMBER_STATE'],
  ])('główna jednostka %j → %s', (jurisdiction, status) => {
    expect(
      assessment({ ...activityAnswers('Z1.IC.4'), ...jurisdiction, ...figures([800, 300, 200]) }).result.status,
    ).toBe(status);
  });
});

describe('niespójne odpowiedzi', () => {
  it('decyzja organu przy braku działalności w Polsce daje wynik z ostrzeżeniem', () => {
    const { state, result } = assessment({
      B1: 'DECISION_7L_ESSENTIAL',
      B2: '2026-09-01',
      E1: 'OUTSIDE_EU',
      E2: 'NONE',
    });
    expect(result).toMatchObject({
      status: 'NOT_COVERED',
      reasons: ['TERRITORY'],
      flags: ['INCONSISTENCY'],
      deadlines: null,
    });
    expect(codes(state.warnings)).toEqual(['E2:V-12']);
  });

  it('dotychczasowy operator bez działalności z załączników zachowuje status, ale dostaje ostrzeżenie', () => {
    const { state, result } = assessment({ B3: 'YES', F1: ['NONE'] });
    expect(result.status).toBe('ESSENTIAL');
    expect(result.reasons).toEqual([]);
    expect(codes(state.warnings)).toEqual(['F1:V-12']);
    expect(result.flags).toContain('INCONSISTENCY');
  });

  it('dane własne większe niż dane grupy i stare sprawozdanie dają ostrzeżenia bez blokowania wyniku', () => {
    const { state } = assessment({
      ...activityAnswers('Z2.PR.5'),
      H1: 'YES',
      H3: '2024-12-31',
      ...figures([20, 3, 2]),
      H8a: 30,
      H8b: 4_000_000,
      H8c: 1_000_000,
    });
    expect(codes(state.warnings)).toEqual(['H3:V-04', 'H8a:V-10', 'H8b:V-10']);
    expect(state.complete).toBe(true);
  });
});

describe('bank zagraniczny', () => {
  it.each([
    ['2026-12-21', 'Oddział banku zagranicznego', true],
    ['2027-01-11', 'Oddział z państwa trzeciego', false],
  ])('dnia %s pozycja załącznika to „%s”', (date, quote, annotation) => {
    const { result, report } = assessment({ ...activityAnswers('Z1.FIN.3'), ...figures([300, 80, 60]) }, date);
    expect(report.activities[0]?.quote.toLowerCase()).toContain(quote.toLowerCase());
    expect(result.flags.includes('FIN3_2027')).toBe(annotation);
    expect(result.status).toBe('ESSENTIAL');
  });
});
