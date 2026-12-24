import { TestBed } from '@angular/core/testing';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { appConfig } from '../../app.config';

describe('daty w kalendarzu', () => {
  let adapter: DateAdapter<Date>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    adapter = TestBed.inject<DateAdapter<Date>>(DateAdapter);
  });

  it('dzień i miesiąc odczytuje w polskiej kolejności', () => {
    const date = adapter.parse('3.04.2026', null);
    expect(date && adapter.toIso8601(date)).toBe('2026-04-03');
  });

  it('odrzuca daty, których nie ma w kalendarzu', () => {
    const date = adapter.parse('31.02.2026', null);
    expect(date && adapter.isValid(date)).toBe(false);
  });

  it('puste pole nie jest błędną datą', () => {
    expect(adapter.parse('  ', null)).toBeNull();
  });

  it('tydzień zaczyna się w poniedziałek, a opisy są po polsku', () => {
    expect(adapter.getFirstDayOfWeek()).toBe(1);
    expect(TestBed.inject(MatDatepickerIntl).openCalendarLabel).toBe('Otwórz kalendarz');
  });
});
