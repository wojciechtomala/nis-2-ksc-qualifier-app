import type { Answers } from '@shared/models/company.model';

export const TYPICAL_ANSWERS = {
  A: { A1: 'Żadna z powyższych' },
  B: { B1: 'Nie', B3: 'Nie', B4: 'Nie' },
  C: { C1: 'Tak', C2: 'Nie' },
  E: { E1: 'W Polsce' },
  H: {
    H1: 'Nie',
    H2: 'Euro (EUR)',
    H3: '31.12.2025',
    H12: 'Taki sam jak kategoria obliczona z podanych danych',
  },
  I: {
    I1: 'Nie',
    I2: 'Najpóźniej od 3 kwietnia 2026 r.',
    I4: 'Nie',
    I5: 'Podmiot nie jest wpisany i nie złożył wniosku',
    I6: 'Nie',
  },
} satisfies Record<string, Answers>;
