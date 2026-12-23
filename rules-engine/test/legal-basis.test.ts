import { describe, expect, it } from 'vitest';
import { definitions, describeProvision } from '../src/index.js';

const LEGAL_BASES: Record<string, string[]> = {
  'KSC-K-1': ['KSC art. 5 ust. 1 pkt 1'],
  'KSC-K-2': ['KSC art. 5 ust. 1 pkt 2'],
  'KSC-K-3': ['KSC art. 5 ust. 1 pkt 3'],
  'KSC-K-4a': ['KSC art. 5 ust. 1 pkt 4 lit. a'],
  'KSC-K-4b': ['KSC art. 5 ust. 1 pkt 4 lit. b'],
  'KSC-K-4c': ['KSC art. 5 ust. 1 pkt 4 lit. c', 'KSC art. 2 pkt 11c'],
  'KSC-K-4d': ['KSC art. 5 ust. 1 pkt 4 lit. d'],
  'KSC-K-4e': ['KSC art. 5 ust. 1 pkt 4 lit. e', 'KSC art. 7l ust. 2 pkt 1'],
  'KSC-K-4f': ['KSC art. 5 ust. 1 pkt 4 lit. f', 'KSC art. 7m ust. 1'],
  'KSC-K-4g': ['KSC art. 5 ust. 1 pkt 4 lit. g'],
  'KSC-K-4h': ['KSC art. 5 ust. 1 pkt 4 lit. h'],
  'KSC-K-4i': ['KSC art. 5 ust. 1 pkt 4 lit. i'],
  'KSC-K-4j': ['KSC art. 5 ust. 1 pkt 4 lit. j'],
  'KSC-W-1': ['KSC art. 5 ust. 2 pkt 1'],
  'KSC-W-2': ['KSC art. 5 ust. 2 pkt 2'],
  'KSC-W-3': ['KSC art. 5 ust. 2 pkt 3'],
  'KSC-W-4': ['KSC art. 5 ust. 2 pkt 4'],
  'KSC-W-5': ['KSC art. 5 ust. 2 pkt 5'],
  'KSC-W-6': ['KSC art. 5 ust. 2 pkt 6', 'KSC art. 7l ust. 2 pkt 2'],
  'KSC-W-7': ['KSC art. 5 ust. 2 pkt 7'],
  'KSC-W-8': ['KSC art. 5 ust. 2 pkt 8', 'KSC art. 2a'],
  'KSC-LECZ': ['KSC art. 5 ust. 8 pkt 1', 'KSC art. 5 ust. 8 pkt 2'],
  'KSC-GRUPA-K': ['KSC art. 5 ust. 6'],
  'KSC-GRUPA-W': ['KSC art. 5 ust. 7'],
  'KSC-PIER': ['KSC art. 5 ust. 4'],
  'KSC-WIEL-PUBL': ['KSC art. 5 ust. 3'],
  'KSC-WIEL-DATA': ['KSC art. 5 ust. 5', 'GBER zał. I art. 4'],
  'KSC-WYL-1': ['KSC art. 1 ust. 2 pkt 3'],
  'KSC-WYL-2': ['KSC art. 5 ust. 10'],
  'KSC-DEC-MON': ['KSC art. 5 ust. 11'],
  'KSC-PRZEJ-OUK': ['NOWELA art. 33 ust. 4 i 6'],
  'KSC-TER-1': ['KSC art. 5a ust. 1'],
  'KSC-TER-2': ['KSC art. 5a ust. 2'],
  'KSC-TER-3': ['KSC art. 5a ust. 3', 'KSC art. 5a ust. 4', 'KSC art. 5a ust. 5', 'KSC art. 5a ust. 6'],
  'KSC-TER-4': ['KSC art. 5a ust. 7', 'KSC art. 5a ust. 9'],
  'KSC-TER-5': ['KSC art. 5a ust. 10'],
  'KSC-LEX-DORA': ['KSC art. 8i ust. 1'],
  'KSC-LEX-FIN-INNE': ['KSC art. 67k ust. 1'],
  'KSC-LEX-NBP': ['KSC art. 67j ust. 1'],
};

const activitiesInGroup = (name: string) =>
  definitions.activities.filter(({ groups }) => groups.includes(name)).map(({ id }) => id);

describe('podstawy prawne', () => {
  it.each(Object.entries(LEGAL_BASES))('%s', (id, expected) => {
    expect(definitions.rules.find((rule) => rule.id === id)?.legalBasis).toEqual(expect.arrayContaining(expected));
  });

  it('każda reguła nadająca status ma sprawdzoną podstawę', () => {
    const granting = definitions.rules
      .filter(({ effect }) => ['ESSENTIAL', 'IMPORTANT', 'PER_DECISION'].includes(effect))
      .map(({ id }) => id);
    expect(granting.filter((id) => !(id in LEGAL_BASES))).toEqual([]);
  });

  it('usługi cyfrowe to rodzaje z art. 5a ust. 3', () => {
    expect(activitiesInGroup('DIGITAL')).toEqual([
      'Z1.IC.2',
      'Z1.IC.3',
      'Z1.IC.4',
      'Z1.IC.5',
      'Z1.IC.6',
      'Z1.IC.8',
      'Z1.ICT.1',
      'Z1.ICT.2',
      'Z2.CY.1',
      'Z2.CY.2',
      'Z2.CY.3',
    ]);
  });

  it('rozporządzenie 2024/2690 stosują rodzaje z art. 8b ust. 1 i dostawcy usług zaufania', () => {
    expect(activitiesInGroup('ACT_2690')).toEqual([
      'Z1.IC.2',
      'Z1.IC.3',
      'Z1.IC.4',
      'Z1.IC.5',
      'Z1.IC.6',
      'Z1.IC.7',
      'Z1.ICT.1',
      'Z1.ICT.2',
      'Z2.CY.1',
      'Z2.CY.2',
      'Z2.CY.3',
    ]);
  });

  it('DORA dotyczy całego sektora bankowości i infrastruktury rynków finansowych', () => {
    expect(activitiesInGroup('FIN_DORA')).toEqual(
      definitions.activities.filter(({ sector }) => sector === 'FIN').map(({ id }) => id),
    );
  });

  it('z urzędu wpisywane są podmioty publiczne i dostawcy usług zaufania', () => {
    expect(activitiesInGroup('EX_OFFICIO')).toEqual(['Z1.IC.7', ...activitiesInGroup('PUBLIC')]);
  });
});

describe('opis przepisu', () => {
  it('podaje artykuł z nazwą aktu i treścią', () => {
    expect(describeProvision('KSC art. 5 ust. 1 pkt 4 lit. a')).toMatchObject({
      act: 'KSC',
      label: expect.stringMatching(/^art\. 5 ust\. 1 pkt 4 lit\. a /),
      quote: expect.stringContaining('dostawca usług DNS'),
    });
  });

  it('pozycję załącznika opisuje nazwą sektora', () => {
    expect(describeProvision('KSC zał. 1 „Energia”').label).toMatch(/^zał\. 1 .+, sektor „Energia”$/);
  });

  it('dla innych aktów nie podaje cytatu', () => {
    expect(describeProvision('GBER zał. I art. 2')).toMatchObject({ act: 'GBER', quote: null });
  });

  it('odrzuca nieznany akt', () => {
    expect(() => describeProvision('XYZ art. 1')).toThrow('Brak definicji');
  });
});
