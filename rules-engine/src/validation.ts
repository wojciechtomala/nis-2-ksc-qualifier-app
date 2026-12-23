import { isValidDate } from './dates.js';
import { messages } from './definitions.js';
import { formatNumber, fillText } from './texts.js';
import type { Answer, VisibleQuestion, ValidationIssue, NumberRange } from './types.js';

export type CheckResult = { value: Answer } | { error: ValidationIssue } | null;

export function issue(question: string | null, code: string, values: Record<string, string> = {}): ValidationIssue {
  return { question, code, message: fillText(messages.validation.messages[code] ?? code, values) };
}

export function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
}

function describeRange({ min, max, exclusiveMin }: NumberRange): string {
  return exclusiveMin
    ? `większą od ${formatNumber(min)} i nie większą niż ${formatNumber(max)}`
    : `od ${formatNumber(min)} do ${formatNumber(max)}`;
}

function isNumberInRange(value: unknown, range: NumberRange): value is number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  if (value > range.max || value < range.min || (range.exclusiveMin === true && value === range.min)) return false;
  return Number(value.toFixed(range.decimals)) === value;
}

export function checkValue(question: VisibleQuestion, value: unknown): CheckResult {
  const error = (code: string, values?: Record<string, string>) => ({ error: issue(question.key, code, values) });
  if (isEmpty(value)) return null;
  switch (question.type) {
    case 'confirmation':
      if (value === false) return null;
      return value === true ? { value } : error('V-02');
    case 'text':
      if (typeof value !== 'string') return error('V-02');
      return question.maxLength !== null && value.length > question.maxLength
        ? error('V-15', { max: formatNumber(question.maxLength) })
        : { value };
    case 'number':
      if (question.range === null) return error('V-02');
      if (isNumberInRange(value, question.range)) return { value };
      return error('V-03', { range: describeRange(question.range), decimals: formatNumber(question.range.decimals) });
    case 'date': {
      const { from = null, to = null } = question.dateRange ?? {};
      const inRange = isValidDate(value) && (from === null || value >= from) && (to === null || value <= to);
      return inRange ? { value } : error('V-04');
    }
    case 'singleChoice':
      return typeof value === 'string' && question.options.some(({ code }) => code === value)
        ? { value }
        : error('V-02');
    case 'multipleChoice': {
      if (!Array.isArray(value) || new Set(value).size !== value.length) return error('V-02');
      const selected = question.options.filter(({ code }) => value.includes(code));
      if (selected.length !== value.length) return error('V-02');
      if (selected.length > 1 && selected.some(({ exclusive }) => exclusive)) return error('V-06');
      return { value: selected.map(({ code }) => code) };
    }
  }
}
