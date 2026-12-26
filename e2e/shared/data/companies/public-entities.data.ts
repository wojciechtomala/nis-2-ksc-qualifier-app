import { SECTORS } from '@shared/constants/sectors.constants';
import { STATUS } from '@shared/constants/statuses.constants';
import { DEADLINES } from '@shared/data/deadlines.data';
import { TYPICAL_ANSWERS } from '@shared/data/typical-answers.data';
import { company } from '@shared/utils/company.utils';

const EX_OFFICIO_DEADLINES = {
  'Wdrożenie obowiązków': '3 kwietnia 2027 r.',
  'Pierwszy audyt podmiotu kluczowego': '3 kwietnia 2028 r.',
  'Kary pieniężne': '3 kwietnia 2028 r.',
};

export const WATERWORKS = company({
  name: 'Wodociągi Demo sp. z o.o.',
  description: 'duża gminna spółka wodno-kanalizacyjna',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: {
      C1: 'Tak',
      C2: 'Tak: jednostka, instytucja kultury lub spółka samorządu gminy (także miasta na prawach powiatu)',
    },
    D: {
      D4: 'Spółka wykonująca zadania o charakterze użyteczności publicznej (np. wodociągi, komunikacja miejska, gospodarka odpadami)',
      D6: 'Tak',
    },
    F: { F1: [SECTORS.water, SECTORS.sewage] },
    F3: { 'F3.WATER': 'Tak', 'F3.SEWAGE': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '260', H5: '60 000 000', H6: '50 000 000' },
    I: { ...TYPICAL_ANSWERS.I, I4: 'Tak', I5: 'Podmiot jest wpisany do wykazu' },
  },
  result: {
    status: STATUS.essential,
    explanation: 'Duży podmiot z załącznika nr 1',
    statuses: {
      'Dostarczanie wody przeznaczonej do spożycia przez ludzi': STATUS.essential,
      'Odprowadzanie lub oczyszczanie ścieków': STATUS.essential,
      'Samorządowa jednostka budżetowa, zakład budżetowy, instytucja kultury albo spółka wykonująca zadania użyteczności publicznej':
        STATUS.important,
    },
    legalBasis: [
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 8 uKSC',
      'art. 2a uKSC',
    ],
    size: ['duży przedsiębiorca'],
    deadlines: EX_OFFICIO_DEADLINES,
    annotations: ['Wpis do wykazu z urzędu'],
  },
});

export const HOSPITAL = company({
  name: 'Szpital Powiatowy Demo',
  description: 'samodzielny publiczny zakład opieki zdrowotnej, 250 osób lub więcej',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: { C1: 'Nie', C2: 'Tak: jednostka, instytucja kultury lub spółka samorządu powiatu' },
    D: { D3: 'Samodzielny publiczny zakład opieki zdrowotnej (SP ZOZ)' },
    F: { F1: [SECTORS.none] },
    H: { H11: '250 osób lub więcej' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.essential,
    explanation: 'Podmiot leczniczy niebędący przedsiębiorcą: decyduje liczba zatrudnionych osób',
    statuses: { 'Podmiot leczniczy (szpital, przychodnia, sanatorium)': STATUS.essential },
    legalBasis: [
      'art. 5 ust. 8 pkt 1 uKSC',
      'art. 5 ust. 8 pkt 2 uKSC',
      'pkt 3.20 Q&A Ministerstwa Cyfryzacji',
      'pkt 3.23 Q&A Ministerstwa Cyfryzacji',
    ],
    size: [],
    deadlines: DEADLINES.essentialEntity,
    annotations: [],
  },
});

export const MUNICIPAL_OFFICE = company({
  name: 'Urząd Gminy Demo',
  description: 'urząd gminy, 50 etatów lub więcej',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: {
      C1: 'Nie',
      C2: 'Tak: jednostka, instytucja kultury lub spółka samorządu gminy (także miasta na prawach powiatu)',
    },
    D: {
      D4: 'Urząd gminy (także urząd miasta i urząd miasta na prawach powiatu)',
      D5: '50 etatów lub więcej',
    },
    F: { F1: [SECTORS.none] },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.essential,
    explanation: 'Podmiot publiczny z załącznika nr 1',
    statuses: { 'Urząd gminy zatrudniający co najmniej 50 osób': STATUS.essential },
    legalBasis: [
      'zał. 1 uKSC, sektor „Podmioty publiczne”, pkt 4',
      'art. 5 ust. 1 pkt 4 lit. d uKSC',
    ],
    size: [],
    deadlines: EX_OFFICIO_DEADLINES,
    annotations: ['Wpis do wykazu z urzędu'],
  },
});

export const COURT = company({
  name: 'Sąd Demo',
  description: 'jednostka państwowa, która nie jest przedsiębiorcą',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: {
      C1: 'Tak',
      C2: 'Tak: jednostka państwowa albo instytucja wymieniona w ustawie z nazwy (np. urząd, sąd, agencja, NBP, BGK, wojewódzki fundusz ochrony środowiska)',
    },
    D: {
      D1: 'Organ władzy publicznej (w tym administracji rządowej), organ kontroli państwowej lub ochrony prawa, sąd lub trybunał albo urząd obsługujący taki organ',
    },
    F: { F1: [SECTORS.none] },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.essential,
    explanation: 'Podmiot publiczny z załącznika nr 1',
    statuses: {
      'Organ władzy publicznej, kontroli państwowej lub ochrony prawa, sąd lub trybunał albo urząd obsługujący taki organ':
        STATUS.essential,
    },
    legalBasis: ['art. 5 ust. 1 pkt 4 lit. d uKSC'],
    size: [],
    deadlines: EX_OFFICIO_DEADLINES,
    annotations: ['Wpis do wykazu z urzędu', 'Niespójne odpowiedzi'],
  },
});
