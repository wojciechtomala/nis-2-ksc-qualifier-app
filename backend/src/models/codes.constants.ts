import { definitions, type GroupException, type TwoYearRule } from 'nis2-ksc-rules-engine';

const { categories, deadlines, statuses } = definitions.messages;

export const RESULT_STATUSES = statuses.map(({ id }) => id);
export const STATUSES = RESULT_STATUSES.filter((status) => status !== 'UNDETERMINED');
export const SIZE_CATEGORIES = categories.map(({ id }) => id);
export const DEADLINE_VARIANTS = deadlines.variants.map(({ id }) => id);
export const REGISTRATION_CODES = deadlines.registration.map(({ id }) => id);
export const TWO_YEAR_RULES: readonly TwoYearRule[] = ['NO_CHANGE', 'KEPT', 'CHANGED', 'UNKNOWN'];
export const GROUP_EXCEPTIONS: readonly GroupException[] = ['NONE', 'APPLIED', 'UNCERTAIN'];
