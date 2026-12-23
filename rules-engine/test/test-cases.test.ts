import { describe, expect, it } from 'vitest';
import { assessment, visibleKeys } from './helpers.js';
import { TEST_CASES, type TestCase } from './test-cases.js';
import type { Deadlines } from '../src/index.js';

function defaultDeadlines({ status, flags }: TestCase): Deadlines | null {
  if (status !== 'ESSENTIAL' && status !== 'IMPORTANT') return null;
  const exOfficio = flags.includes('EX_OFFICIO_REGISTRATION');
  return {
    variant: 'FROM_START',
    registration: exOfficio ? 'EX_OFFICIO' : 'SELF_REGISTRATION_OVERDUE',
    countedFrom: null,
    registrationDue: exOfficio ? null : '2026-10-03',
    obligationsDue: '2027-04-03',
    auditDue: status === 'ESSENTIAL' ? '2028-04-03' : null,
    penaltiesFrom: '2028-04-03',
  };
}

describe('przypadki ze specyfikacji', () => {
  it('obejmują wszystkie numery od TC-01 do TC-68', () => {
    expect(TEST_CASES.map(({ id }) => id)).toEqual(
      Array.from({ length: 68 }, (_, i) => `TC-${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('każdy podmiot objęty ustawą ma podstawę terytorialną', () => {
    const withoutBasis = TEST_CASES.filter(
      ({ status, answers }) =>
        ['ESSENTIAL', 'IMPORTANT'].includes(status) && (answers.A1 ?? 'NONE_OF_THESE') === 'NONE_OF_THESE',
    )
      .filter(
        ({ answers }) => !assessment(answers).result.rules.some((rule) => ['KSC-TER-1', 'KSC-TER-5'].includes(rule)),
      )
      .map(({ id }) => id);
    expect(withoutBasis).toEqual([]);
  });

  it.each(TEST_CASES)('$id: $description', (testCase) => {
    const { state, result, report } = assessment(testCase.answers);
    const questions = visibleKeys(state);

    expect(result.status).toBe(testCase.status);
    expect(result.rules).toEqual(expect.arrayContaining(testCase.rules));
    expect([...result.flags].sort()).toEqual([...testCase.flags].sort());
    expect([...result.reasons].sort()).toEqual([...(testCase.reasons ?? [])].sort());
    expect(result.deadlines).toEqual(
      testCase.deadlines ? { ...defaultDeadlines(testCase), ...testCase.deadlines } : defaultDeadlines(testCase),
    );
    expect(report.status.code).toBe(testCase.status);
    expect(state.complete).toBe(true);

    if (testCase.forRegistration) expect(result.activitiesForRegistration).toEqual(testCase.forRegistration);
    if (testCase.blockH !== undefined) expect(questions.includes('H4')).toBe(testCase.blockH);
    expect(questions.includes('J1')).toBe(testCase.blockJ ?? false);
    if (testCase.lastQuestion) expect(questions.at(-1)).toBe(testCase.lastQuestion);
    expect(state.endedEarly).toBe(testCase.lastQuestion !== undefined);
  });
});
