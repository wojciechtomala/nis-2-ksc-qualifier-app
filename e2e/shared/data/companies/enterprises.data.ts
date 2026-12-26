import { SECTORS } from '@shared/constants/sectors.constants';
import { STATUS } from '@shared/constants/statuses.constants';
import { DEADLINES } from '@shared/data/deadlines.data';
import { TYPICAL_ANSWERS } from '@shared/data/typical-answers.data';
import { company } from '@shared/utils/company.utils';

export const CYBERSECURITY_FIRM = company({
  name: 'Cyberochrona Demo sp. z o.o.',
  description: 'mała firma, która świadczy usługi cyberbezpieczeństwa',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.ictServices] },
    'F2-ICT': {
      'F2.ICT': [
        'Usługi zarządzane w zakresie cyberbezpieczeństwa (MSSP): SOC, obsługa incydentów, testy, audyty, doradztwo',
      ],
    },
    F3: { 'F3.MSSP': 'Tak, dla klientów zewnętrznych' },
    G: { G1: 'W Polsce (sugerowana odpowiedź)' },
    H: {
      ...TYPICAL_ANSWERS.H,
      H2: 'Złoty (PLN)',
      H4: '20',
      H5: '12 900 000',
      H6: '8 600 000',
      H7: '4,30',
    },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.essential,
    explanation: 'Co najmniej mały dostawca usług zarządzanych w zakresie cyberbezpieczeństwa',
    statuses: {
      'Usługi zarządzane w zakresie cyberbezpieczeństwa (MSSP): SOC, obsługa incydentów, testy, audyty, doradztwo':
        STATUS.essential,
    },
    legalBasis: [
      'art. 5a ust. 3 uKSC',
      'art. 5a ust. 4 uKSC',
      'art. 5a ust. 5 uKSC',
      'art. 5a ust. 6 uKSC',
      'art. 5 ust. 1 pkt 3 uKSC',
    ],
    size: ['mały przedsiębiorca'],
    deadlines: DEADLINES.essentialEntity,
    annotations: [
      'Jedna osoba do kontaktu',
      'Wymagania techniczne z rozporządzenia 2024/2690',
      'Przeliczenie walut',
    ],
  },
});

export const BANK = company({
  name: 'Bank Demo S.A.',
  description: 'duży bank krajowy',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.banking] },
    'F2-FIN': { 'F2.FIN': ['Bank krajowy (także spółdzielczy)'] },
    H: { ...TYPICAL_ANSWERS.H, H4: '5 000', H5: '2 000 000 000', H6: '40 000 000 000' },
    I: { ...TYPICAL_ANSWERS.I, I1: 'Tak (sugerowana odpowiedź)' },
  },
  result: {
    status: STATUS.essential,
    explanation: 'Duży podmiot z załącznika nr 1',
    statuses: { 'Bank krajowy (także spółdzielczy)': STATUS.essential },
    legalBasis: ['art. 5 ust. 1 pkt 1 uKSC'],
    size: ['duży przedsiębiorca'],
    deadlines: DEADLINES.essentialEntity,
    annotations: ['Rozporządzenie DORA zamiast części ustawy'],
  },
});

export const MACHINE_FACTORY = company({
  name: 'Fabryka Maszyn Demo sp. z o.o.',
  description: 'średni producent maszyn',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.manufacturing] },
    'F2-PR': {
      'F2.PR': ['Produkcja maszyn i urządzeń, gdzie indziej niesklasyfikowana (dział 28)'],
    },
    H: { ...TYPICAL_ANSWERS.H, H4: '120', H5: '25 000 000', H6: '20 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.important,
    explanation: 'Średni lub duży podmiot z załącznika nr 2',
    statuses: {
      'Produkcja maszyn i urządzeń, gdzie indziej niesklasyfikowana (dział 28)': STATUS.important,
    },
    legalBasis: ['art. 5 ust. 2 pkt 2 uKSC'],
    size: ['średni przedsiębiorca'],
    deadlines: DEADLINES.importantEntity,
    annotations: [],
  },
});

export const COURIER = company({
  name: 'Kurier Demo sp. z o.o.',
  description: 'średnia firma kurierska, która spełniła warunki po wejściu nowelizacji',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.postal] },
    F3: { 'F3.POSTAL': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '80', H5: '15 000 000', H6: '10 000 000' },
    I: { ...TYPICAL_ANSWERS.I, I2: 'Od późniejszego dnia', I3: '01.08.2026' },
  },
  result: {
    status: STATUS.important,
    explanation: 'Średni lub duży podmiot z załącznika nr 2',
    statuses: { 'Usługi pocztowe, także kurierskie': STATUS.important },
    legalBasis: ['art. 5 ust. 2 pkt 2 uKSC'],
    size: ['średni przedsiębiorca'],
    deadlines: {
      'Wpis do wykazu': '1 lutego 2027 r.',
      'Wdrożenie obowiązków': '1 sierpnia 2027 r.',
      'Kary pieniężne': '3 kwietnia 2028 r.',
    },
    annotations: [],
  },
});

export const BAKERY = company({
  name: 'Piekarnia Demo',
  description: 'piekarnia ze sklepami firmowymi',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.food] },
    F3: { 'F3.FOOD': 'Nie' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.notCovered,
    explanation:
      'Działalność nie spełnia warunku zapisanego w definicji lub w załączniku do ustawy.',
    statuses: {
      'Dystrybucja hurtowa żywności albo jej przemysłowa produkcja lub przetwarzanie':
        STATUS.notCovered,
    },
    legalBasis: [
      'zał. 2 uKSC, sektor „Produkcja, przetwarzanie i dystrybucja żywności”',
      'pkt 1.47 Q&A Ministerstwa Cyfryzacji',
    ],
    size: [],
    deadlines: DEADLINES.none,
    annotations: ['Wymagania klientów'],
  },
});

export const FOOD_PRODUCER = company({
  name: 'Przetwórnia Demo sp. z o.o.',
  description: 'mały producent żywności poniżej progu wielkości',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.food] },
    F3: { 'F3.FOOD': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '30', H5: '8 000 000', H6: '5 000 000' },
    I: TYPICAL_ANSWERS.I,
    J: { J1: ['Żadna z powyższych'] },
  },
  result: {
    status: STATUS.notCovered,
    explanation:
      'Działalność jest wymieniona w załączniku do ustawy, ale podmiot nie osiąga wymaganej wielkości.',
    statuses: {
      'Dystrybucja hurtowa żywności albo jej przemysłowa produkcja lub przetwarzanie':
        STATUS.notCovered,
    },
    legalBasis: [
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 2 uKSC',
      'zał. I art. 2 rozporządzenia 651/2014',
    ],
    size: ['mały przedsiębiorca'],
    deadlines: DEADLINES.none,
    annotations: ['Wymagania klientów'],
  },
});

export const SOFTWARE_HOUSE = company({
  name: 'Software Demo sp. z o.o.',
  description: 'firma, która tylko tworzy oprogramowanie',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.otherIt] },
    F3: {
      'F3.IT': ['Żadna: tylko oprogramowanie, sprzęt, integracja albo odsprzedaż cudzych usług'],
    },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.notCovered,
    explanation:
      'Sama rola dostawcy oprogramowania lub sprzętu nie wystarcza, by podlegać ustawie.',
    statuses: {},
    legalBasis: [
      'art. 5a ust. 1 uKSC',
      'art. 8 ust. 1 pkt 2 lit. e uKSC',
      'art. 2 pkt 4j uKSC',
      'pkt 1.23 Q&A Ministerstwa Cyfryzacji',
      'pkt 1.38 Q&A Ministerstwa Cyfryzacji',
    ],
    size: [],
    deadlines: DEADLINES.none,
    annotations: ['Wymagania klientów'],
  },
});
