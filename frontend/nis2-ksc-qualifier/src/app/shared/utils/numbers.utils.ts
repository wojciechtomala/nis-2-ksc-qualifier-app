const NUMBER = /^\d+(?:[.,]\d*)?$/;

const formatter = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 4 });

export function parseNumber(text: string): number | string {
  const compact = text.replace(/\s/g, '');
  return NUMBER.test(compact) ? Number(compact.replace(',', '.')) : text.trim();
}

export function formatNumber(value: number): string {
  return formatter.format(value);
}
