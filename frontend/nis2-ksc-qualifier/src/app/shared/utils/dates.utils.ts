const POLISH_DATE = /^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})$/;

export function twoDigits(value: number | string): string {
  return String(value).padStart(2, '0');
}

export function polishDateToIso(text: string): string {
  const [, day = '', month = '', year = ''] = POLISH_DATE.exec(text) ?? [];
  return year ? `${year}-${twoDigits(month)}-${twoDigits(day)}` : text;
}

export function todayInPoland(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
}
