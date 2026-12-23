import { formatDate } from './dates.js';
import { legalActById, definitions, constants } from './definitions.js';
import type { Penalty, ProvisionDescription } from './types.js';

const PLACEHOLDER = /\{(\w+)\}/g;
const ANNEX = /^(zał\. \d+) „(.+)”(?: (.+))?$/;

export function formatNumber(value: number): string {
  const [whole = '', fraction] = String(value).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return fraction === undefined ? grouped : `${grouped},${fraction}`;
}

function penaltyConstants(prefix: string, penalty: Penalty): Record<string, string> {
  return {
    [`${prefix}_AMOUNT`]: formatNumber(penalty.amountEur),
    [`${prefix}_PERCENT`]: formatNumber(penalty.revenuePercent),
    [`${prefix}_MINIMUM`]: formatNumber(penalty.minimumPln),
    [`${prefix}_BASE`]: formatNumber(penalty.baseWithoutRevenueEur),
  };
}

export const TEXT_CONSTANTS: Readonly<Record<string, string>> = {
  RULES_VERSION: constants.RULES_VERSION,
  LAW_AS_OF: formatDate(constants.LAW_AS_OF),
  DONT_KNOW: formatNumber(constants.limits.DONT_KNOW),
  SPECIAL_PLN: formatNumber(constants.penalties.SPECIAL_PLN),
  MANAGER_PERCENT: formatNumber(constants.penalties.MANAGER_PERCENT),
  PUBLIC_MANAGER_PERCENT: formatNumber(constants.penalties.PUBLIC_MANAGER_PERCENT),
  ...penaltyConstants('ESSENTIAL', constants.penalties.ESSENTIAL),
  ...penaltyConstants('IMPORTANT', constants.penalties.IMPORTANT),
  ...Object.fromEntries(Object.entries(constants.dates).map(([name, date]) => [name, formatDate(date)])),
  ...Object.fromEntries(Object.entries(constants.periods).map(([name, count]) => [name, formatNumber(count)])),
};

export function placeholders(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map(([, name = '']) => name);
}

export function fillText(text: string, values: Readonly<Record<string, string>> = {}): string {
  return text
    .replace(PLACEHOLDER, (placeholder, name: string) => values[name] ?? TEXT_CONSTANTS[name] ?? placeholder)
    .replaceAll('r..', 'r.');
}

export function splitReference(reference: string): { act: string; unit: string } {
  const space = reference.indexOf(' ');
  if (space === -1) return { act: reference, unit: '' };
  return { act: reference.slice(0, space), unit: reference.slice(space + 1) };
}

export function splitAnnex(unit: string): { annex: string; sector: string; rest: string } | null {
  const [, annex, sector, rest = ''] = ANNEX.exec(unit) ?? [];
  return annex !== undefined && sector !== undefined ? { annex, sector, rest } : null;
}

export function describeProvision(reference: string): ProvisionDescription {
  const { act: id, unit } = splitReference(reference);
  const act = legalActById(id);
  const annex = splitAnnex(unit);
  const label = annex
    ? `${annex.annex} ${act.shortName}, sektor „${annex.sector}”${annex.rest ? `, ${annex.rest}` : ''}`
    : unit
      ? `${unit} ${act.shortName}`
      : act.name;
  return { reference, act: id, label, quote: definitions.provisions[reference] ?? null };
}
