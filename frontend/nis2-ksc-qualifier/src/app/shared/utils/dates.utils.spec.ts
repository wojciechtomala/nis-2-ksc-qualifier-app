import { vi } from 'vitest';
import { todayInPoland } from './dates.utils';

describe('dzisiejsza data', () => {
  it('jest datą w Polsce, a nie w strefie urządzenia', () => {
    vi.useFakeTimers({ now: new Date('2026-12-21T23:30:00Z'), toFake: ['Date'] });

    expect(todayInPoland()).toBe('2026-12-22');
  });
});
