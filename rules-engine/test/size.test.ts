import { describe, expect, it } from 'vitest';
import { figures, activityAnswers, groupFigures, assessment, type Figures } from './helpers.js';
import { sizeCategory, establishedCategory, type SizeCategory, type Answers } from '../src/index.js';

const MACHINERY = activityAnswers('Z2.PR.5');

describe('kategoria wielkości z danych', () => {
  it.each<[string, Figures, SizeCategory]>([
    ['WIEL-01', [9.9, 2, 5], 'MICRO'],
    ['WIEL-02', [10, 1, 1], 'SMALL'],
    ['WIEL-03', [5, 3, 3], 'SMALL'],
    ['WIEL-04', [49.9, 10, 50], 'SMALL'],
    ['WIEL-05', [50, 5, 5], 'MEDIUM'],
    ['WIEL-06', [100, 60, 30], 'MEDIUM'],
    ['WIEL-07', [249.9, 50.01, 43.01], 'LARGE'],
    ['WIEL-08', [250, 1, 1], 'LARGE'],
    ['zerowe dane', [0, 0, 0], 'MICRO'],
    ['obrót równy progowi średniego', [249, 50, 43.01], 'MEDIUM'],
    ['bilans równy progowi średniego', [249, 50.01, 43], 'MEDIUM'],
    ['mało osób, ale oba progi średniego przekroczone', [3, 60, 60], 'LARGE'],
    ['mało osób, oba progi małego przekroczone', [3, 11, 11], 'MEDIUM'],
  ])('%s: %j → %s', (_, [headcount, turnover, balanceSheet], expected) => {
    expect(sizeCategory(headcount, turnover * 1e6, balanceSheet * 1e6)).toBe(expected);
  });
});

describe('zasada dwóch lat obrotowych', () => {
  it.each<[SizeCategory, SizeCategory | null, SizeCategory | null, SizeCategory]>([
    ['MEDIUM', 'SMALL', 'SMALL', 'SMALL'],
    ['MEDIUM', 'SMALL', 'MEDIUM', 'MEDIUM'],
    ['SMALL', 'MEDIUM', 'MEDIUM', 'MEDIUM'],
    ['SMALL', 'MEDIUM', 'SMALL', 'SMALL'],
    ['LARGE', 'SMALL', 'MEDIUM', 'MEDIUM'],
    ['LARGE', 'SMALL', 'LARGE', 'LARGE'],
    ['MEDIUM', 'SMALL', 'LARGE', 'MEDIUM'],
    ['MICRO', 'LARGE', 'MEDIUM', 'MEDIUM'],
    ['MEDIUM', 'LARGE', 'MICRO', 'MEDIUM'],
    ['LARGE', 'MEDIUM', 'SMALL', 'MEDIUM'],
    ['MEDIUM', 'MEDIUM', 'SMALL', 'MEDIUM'],
    ['MEDIUM', null, null, 'MEDIUM'],
    ['MEDIUM', 'SMALL', null, 'SMALL'],
  ])('dane %s, dotąd %s, rok wcześniej %s → %s', (fromData, current, previous, expected) => {
    expect(establishedCategory(fromData, current, previous)).toBe(expected);
  });

  it.each<[string, Figures, Answers, SizeCategory, string]>([
    ['WIEL-10', [120, 30, 25], { H12: 'SMALL', H12a: 'SMALL' }, 'SMALL', 'KEPT'],
    ['WIEL-11', [120, 30, 25], { H12: 'SMALL', H12a: 'MEDIUM' }, 'MEDIUM', 'CHANGED'],
    ['WIEL-12', [40, 8, 6], { H12: 'MEDIUM', H12a: 'MEDIUM' }, 'MEDIUM', 'KEPT'],
    ['WIEL-13', [300, 80, 60], { H12: 'SMALL', H12a: 'MEDIUM' }, 'MEDIUM', 'CHANGED'],
    ['WIEL-14', [120, 30, 25], { H12: 'DONT_KNOW' }, 'MEDIUM', 'UNKNOWN'],
  ])('%s', (_, given, answers, expected, twoYearRule) => {
    const { result } = assessment({ ...MACHINERY, ...figures(given), ...answers });
    expect(result.sizeCategory).toBe(expected);
    expect(result.size?.twoYearRule).toBe(twoYearRule);
    expect(result.flags).toContain('TWO_PERIODS');
  });

  it('WIEL-15: nowy podmiot używa danych szacunkowych bez pytania o poprzedni rok', () => {
    const { result } = assessment({ ...MACHINERY, ...figures([120, 30, 25]), H12: 'FIRST_YEAR' });
    expect(result.sizeCategory).toBe('MEDIUM');
    expect(result.flags).not.toContain('TWO_PERIODS');
  });
});

describe('waluta', () => {
  const zlotyAtRate = (H5: number, H6: number, H7: number, H4 = 20) =>
    assessment({ ...MACHINERY, H2: 'PLN', H4, H5, H6, H7 }).result;

  it('WIEL-09: kwoty w złotych przelicza podanym kursem', () => {
    const result = zlotyAtRate(12_900_000, 8_600_000, 4.3);
    expect(result.sizeCategory).toBe('SMALL');
    expect(result.flags).toContain('NBP_RATE');
    expect(result.nbpRate).toEqual({ date: '2025-12-31', rate: 4.3 });
  });

  it('zaokrągla przeliczenie do centów, więc próg nie zależy od błędów zmiennoprzecinkowych', () => {
    expect(8_000_200 / 4.0001).toBeGreaterThan(2_000_000);
    expect(zlotyAtRate(8_000_200, 8_000_200, 4.0001, 5).sizeCategory).toBe('MICRO');
    expect(zlotyAtRate(8_000_200.05, 8_000_200.05, 4.0001, 5).sizeCategory).toBe('SMALL');
  });

  it('dla kwot w euro nie zapisuje kursu', () => {
    expect(assessment({ ...MACHINERY, ...figures([20, 3, 2]) }).result.nbpRate).toBeNull();
  });
});

describe('grupa kapitałowa', () => {
  it('liczy wielkość z danych całej grupy', () => {
    const { result } = assessment({ ...MACHINERY, ...groupFigures([150, 30, 25], [20, 3, 2]) });
    expect(result.status).toBe('IMPORTANT');
    expect(result.size).toMatchObject({ established: 'MEDIUM', own: 'SMALL', groupException: 'NONE' });
    expect(result.flags).toContain('GROUP');
  });

  it('niezależny system obniża duży podmiot z załącznika nr 1 do kategorii z danych własnych', () => {
    const { result } = assessment({
      ...activityAnswers('Z1.EN.6'),
      ...groupFigures([400, 90, 70], [20, 3, 2]),
      H9: 'YES',
    });
    expect(result.status).toBe('NOT_COVERED');
    expect(result.reasons).toEqual(['GROUP_EXCEPTION']);
    expect(result.rules).toContain('KSC-GRUPA-K');
  });

  it('wyjątek nie działa, gdy system jest wspólny i usługi są świadczone razem z grupą', () => {
    const { result } = assessment({
      ...activityAnswers('Z1.EN.6'),
      ...groupFigures([400, 90, 70], [120, 30, 25]),
      H9: 'NO',
      H10: 'YES',
    });
    expect(result.status).toBe('ESSENTIAL');
    expect(result.size?.groupException).toBe('NONE');
  });

  it.each<[string, string, Figures, Figures, string]>([
    ['telekomunikacja w średniej grupie', 'Z1.IC.9', [120, 30, 25], [20, 3, 2], 'IMPORTANT'],
    ['usługi bezpieczeństwa w małej grupie', 'Z1.ICT.2', [20, 3, 2], [4, 0.5, 0.4], 'NOT_COVERED'],
    ['załącznik nr 2 w dużej grupie', 'Z2.PR.5', [400, 90, 70], [20, 3, 2], 'NOT_COVERED'],
  ])('oznacza wyjątek zastosowany poza dosłownym brzmieniem: %s', (_, activity, total, own, status) => {
    const { result } = assessment({ ...activityAnswers(activity), ...groupFigures(total, own), H9: 'YES' });
    expect(result.status).toBe(status);
    expect(result.size?.groupException).toBe('UNCERTAIN');
    expect(result.flags).toContain('GROUP_UNCERTAIN');
  });

  it('wyjątek grupy nie wpływa na podmiot objęty niezależnie od wielkości', () => {
    const { result } = assessment({
      ...activityAnswers('Z1.IC.2'),
      ...groupFigures([400, 90, 70], [5, 0.5, 0.4]),
      H9: 'YES',
    });
    expect(result.status).toBe('ESSENTIAL');
    expect(result.size?.groupException).toBe('NONE');
  });
});
