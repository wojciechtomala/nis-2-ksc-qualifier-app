export const API = {
  assessment: '/api/v1/assessment',
  nbpRate: '/api/v1/nbp-rate',
} as const;

export const REQUEST_TIMEOUT = 10_000;

export const NO_CONNECTION = 'Nie udało się połączyć z serwerem. Spróbuj ponownie za chwilę.';
