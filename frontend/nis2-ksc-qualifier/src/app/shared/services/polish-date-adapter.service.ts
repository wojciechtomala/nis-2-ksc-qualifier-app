import { Service } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';
import { isValidDate } from 'nis2-ksc-rules-engine';
import { polishDateToIso, twoDigits } from '@shared/utils/dates.utils';

@Service({ autoProvided: false })
export class PolishDateAdapterService extends NativeDateAdapter {
  override getFirstDayOfWeek(): number {
    return 1;
  }

  override parse(value: unknown): Date | null {
    const text = String(value ?? '').trim();
    return text === '' ? null : (this.fromIso(polishDateToIso(text)) ?? this.invalid());
  }

  override deserialize(value: unknown): Date | null {
    return typeof value === 'string' ? this.fromIso(value) : super.deserialize(value);
  }

  override toIso8601(date: Date): string {
    return [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())].join(
      '-',
    );
  }

  private fromIso(text: string): Date | null {
    if (!isValidDate(text)) return null;
    const [year = 0, month = 1, day = 1] = text.split('-').map(Number);
    return this.createDate(year, month - 1, day);
  }
}
