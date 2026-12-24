import { Service } from '@angular/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

@Service({ autoProvided: false })
export class PolishDatepickerService extends MatDatepickerIntl {
  override calendarLabel = 'Kalendarz';
  override openCalendarLabel = 'Otwórz kalendarz';
  override closeCalendarLabel = 'Zamknij kalendarz';
  override prevMonthLabel = 'Poprzedni miesiąc';
  override nextMonthLabel = 'Następny miesiąc';
  override prevYearLabel = 'Poprzedni rok';
  override nextYearLabel = 'Następny rok';
  override prevMultiYearLabel = 'Poprzednie 24 lata';
  override nextMultiYearLabel = 'Następne 24 lata';
  override switchToMonthViewLabel = 'Wybierz datę';
  override switchToMultiYearViewLabel = 'Wybierz miesiąc i rok';

  override formatYearRangeLabel(start: string, end: string): string {
    return `od ${start} do ${end}`;
  }
}
