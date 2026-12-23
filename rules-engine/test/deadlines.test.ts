import { describe, expect, it } from 'vitest';
import { figures, activityAnswers, assessment } from './helpers.js';
import { formatDate, addMonths, isValidDate, type Answers } from '../src/index.js';

const IMPORTANT = { ...activityAnswers('Z2.PR.5'), ...figures([120, 25, 20]) };
const ESSENTIAL = { ...activityAnswers('Z1.EN.8'), ...figures([600, 120, 90]) };

const deadlines = (answers: Answers, date?: string) => assessment(answers, date).result.deadlines;

describe('rachunek dat', () => {
  it.each([
    ['2026-08-31', 6, '2027-02-28'],
    ['2027-08-31', 6, '2028-02-29'],
    ['2026-08-01', 6, '2027-02-01'],
    ['2026-12-31', 12, '2027-12-31'],
    ['2028-02-29', 12, '2029-02-28'],
    ['2026-10-31', 1, '2026-11-30'],
    ['2026-12-15', 1, '2027-01-15'],
  ])('%s + %i mies. = %s (art. 112 k.c.)', (from, months, expected) => {
    expect(addMonths(from, months)).toBe(expected);
  });

  it.each([
    '2026-02-29',
    '2026-13-01',
    '2026-00-10',
    '2026-04-31',
    '26-04-01',
    '2026-4-1',
    '2026-04-01T00:00',
    '',
    null,
    20260401,
  ])('odrzuca %j', (value) => {
    expect(isValidDate(value)).toBe(false);
  });

  it('zapisuje datę słownie', () => {
    expect(formatDate('2028-02-29')).toBe('29 lutego 2028 r.');
  });
});

describe('terminy podmiotu', () => {
  it('TERM-01: podmiot kluczowy od początku, bez wniosku', () => {
    expect(deadlines(ESSENTIAL)).toEqual({
      variant: 'FROM_START',
      registration: 'SELF_REGISTRATION_OVERDUE',
      countedFrom: null,
      registrationDue: '2026-10-03',
      obligationsDue: '2027-04-03',
      auditDue: '2028-04-03',
      penaltiesFrom: '2028-04-03',
    });
  });

  it('TERM-02: podmiot ważny, który spełnił warunki 1 sierpnia 2026 r.', () => {
    expect(deadlines({ ...IMPORTANT, I2: 'AFTER_AMENDMENT', I3: '2026-08-01' })).toMatchObject({
      variant: 'LATER',
      registration: 'APPLICATION',
      registrationDue: '2027-02-01',
      obligationsDue: '2027-08-01',
      auditDue: null,
    });
  });

  it('TERM-03: termin w miesiącach kończy się ostatniego dnia krótszego miesiąca', () => {
    expect(deadlines({ ...ESSENTIAL, I2: 'AFTER_AMENDMENT', I3: '2026-08-31' })).toMatchObject({
      variant: 'LATER',
      registrationDue: '2027-02-28',
      obligationsDue: '2027-08-31',
      auditDue: '2028-08-31',
    });
  });

  it('TERM-04: decyzja z art. 7l o uznaniu za podmiot ważny', () => {
    const answers = {
      B1: 'DECISION_7L_IMPORTANT',
      B2: '2026-09-01',
      ...activityAnswers('Z2.PR.5'),
      ...figures([20, 3, 2]),
    };
    expect(deadlines(answers)).toMatchObject({
      variant: 'DECISION',
      registration: 'BY_DECISION',
      obligationsDue: '2027-09-01',
      auditDue: null,
    });
  });

  it('TERM-05: podmiot już wpisany zgłasza tylko zmiany danych', () => {
    const { result, report } = assessment({ ...ESSENTIAL, I5: 'REGISTERED' });
    expect(result.deadlines).toMatchObject({
      registration: 'REGISTERED',
      registrationDue: null,
      obligationsDue: '2027-04-03',
    });
    expect(report.deadlines?.registration.text).toContain('14 dni');
  });

  it('przed końcem samorejestracji podaje termin wniosku bez informacji o spóźnieniu', () => {
    expect(deadlines({ ...IMPORTANT, H3: '2025-12-31' }, '2026-10-03')).toMatchObject({
      registration: 'SELF_REGISTRATION_ON_TIME',
      registrationDue: '2026-10-03',
    });
    expect(deadlines({ ...IMPORTANT, H3: '2025-12-31' }, '2026-10-04')).toMatchObject({
      registration: 'SELF_REGISTRATION_OVERDUE',
      registrationDue: '2026-10-03',
    });
  });

  it('wniosek podmiotu, który spełnił warunki później, też może być spóźniony', () => {
    expect(deadlines({ ...IMPORTANT, I2: 'AFTER_AMENDMENT', I3: '2026-04-10' })).toMatchObject({
      registration: 'APPLICATION_OVERDUE',
      registrationDue: '2026-10-10',
    });
  });

  it.each([
    ['APPLICATION_SUBMITTED', 'APPLICATION_SUBMITTED'],
    ['DONT_KNOW', 'SELF_REGISTRATION_OVERDUE'],
  ])('odpowiedź o wpisie %s daje kod %s', (I5, registration) => {
    expect(deadlines({ ...IMPORTANT, I5 })?.registration).toBe(registration);
  });

  it('zawiadomienie organu o wpisie z urzędu zwalnia z wniosku', () => {
    expect(deadlines({ ...IMPORTANT, I4: 'YES' })).toMatchObject({
      registration: 'EX_OFFICIO',
      registrationDue: null,
      variant: 'FROM_START',
    });
  });

  it('bez daty spełnienia warunków nie podaje dat', () => {
    expect(deadlines({ ...ESSENTIAL, I2: 'DONT_KNOW' })).toEqual({
      variant: 'UNKNOWN',
      registration: 'UNKNOWN',
      countedFrom: null,
      registrationDue: null,
      obligationsDue: null,
      auditDue: null,
      penaltiesFrom: '2028-04-03',
    });
  });
});

describe('kilka podstaw statusu naraz', () => {
  const DECISION = { B1: 'DECISION_7L_ESSENTIAL', B2: '2026-09-01' };

  it('przy decyzji i podstawie ustawowej liczy się wcześniejszy termin', () => {
    expect(deadlines({ ...DECISION, ...ESSENTIAL })).toMatchObject({
      variant: 'FROM_START',
      registration: 'BY_DECISION',
      obligationsDue: '2027-04-03',
      auditDue: '2028-04-03',
    });
    expect(deadlines({ ...DECISION, ...IMPORTANT })).toMatchObject({
      variant: 'FROM_START',
      registration: 'BY_DECISION',
      obligationsDue: '2027-04-03',
      auditDue: '2028-09-01',
    });
  });

  it('decyzja wcześniejsza niż spełnienie warunków ustawowych wyznacza terminy', () => {
    expect(
      deadlines({
        B1: 'DECISION_7L_ESSENTIAL',
        B2: '2026-05-04',
        ...IMPORTANT,
        I2: 'AFTER_AMENDMENT',
        I3: '2026-08-01',
      }),
    ).toMatchObject({
      variant: 'DECISION',
      countedFrom: '2026-05-04',
      obligationsDue: '2027-05-04',
      auditDue: '2028-05-04',
      registration: 'BY_DECISION_OVERDUE',
    });
  });

  it('dotychczasowy operator usługi kluczowej zachowuje swój cykl audytów', () => {
    expect(deadlines({ B3: 'YES', ...ESSENTIAL })).toMatchObject({
      variant: 'OES',
      obligationsDue: '2027-04-03',
      auditDue: null,
    });
    expect(deadlines({ B3: 'YES', ...ESSENTIAL, I2: 'DONT_KNOW' })).toMatchObject({
      variant: 'OES',
      obligationsDue: '2027-04-03',
      auditDue: null,
    });
  });

  it('podmiot krytyczny ma terminy ustawowe i wpis z urzędu', () => {
    expect(deadlines({ B4: 'YES', ...IMPORTANT })).toMatchObject({
      variant: 'FROM_START',
      registration: 'EX_OFFICIO',
      auditDue: '2028-04-03',
    });
  });
});
