import { describe, expect, it } from 'vitest';
import { definitions, checkDefinitions, LAW_AS_OF, RULES_VERSION, type Definitions } from '../src/index.js';

const RULES_IN_CODE = ['KSC-GRUPA-K', 'KSC-GRUPA-W', 'KSC-PIER', 'INT-NIEWIEM'];
const DRAFT_MARKER = /\[(INT|ZEWN|KSIĄŻKA|DO SPRAWDZENIA)|\((U|I-|O-|P-)\d+\)|TODO|undefined|\bnull\b/;

type Change = (copy: Definitions) => void;

function problemsAfter(change: Change): string[] {
  const copy = JSON.parse(JSON.stringify(definitions)) as Definitions;
  change(copy);
  return checkDefinitions(copy);
}

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, element]) => (key === 'source' ? [] : texts(element)));
}

function first<T>(list: T[], condition: (element: T) => boolean = () => true): T {
  const element = list.find(condition);
  if (element === undefined) throw new Error('Brak elementu');
  return element;
}

describe('spójność definicji', () => {
  it('reguły, pytania, rodzaje, teksty i przepisy pasują do siebie', () => {
    expect(checkDefinitions()).toEqual([]);
  });

  it('wersja reguł i stan prawny mają ustalony format', () => {
    expect(RULES_VERSION).toMatch(/^\d{4}\.\d{1,2}\.\d{1,2}\.\d+$/);
    expect(LAW_AS_OF).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('katalog obejmuje oba załączniki', () => {
    const sectors = (annex: number) => definitions.sectors.filter((sector) => sector.annex === annex).length;
    expect(definitions.activities).toHaveLength(146);
    expect([sectors(1), sectors(2)]).toEqual([10, 9]);
  });

  it('każda reguła jest gdzieś stosowana', () => {
    const used = JSON.stringify([
      definitions.questions,
      definitions.verificationQuestions,
      definitions.activities,
      definitions.regimes,
    ]);
    const unused = definitions.rules.filter(
      ({ id, condition }) => !condition && !used.includes(`"${id}"`) && !RULES_IN_CODE.includes(id),
    );
    expect(unused.map(({ id }) => id)).toEqual([]);
  });

  it('każda reguła ma nazwę, skutek i podstawę prawną', () => {
    for (const { id, name, effect, legalBasis } of definitions.rules) {
      expect(name.length, id).toBeGreaterThan(5);
      expect(effect.length, id).toBeGreaterThan(0);
      if (id !== 'INT-NIEWIEM') expect(legalBasis.length, id).toBeGreaterThan(0);
    }
  });

  it('teksty nie zawierają znaczników roboczych ani podwójnych spacji', () => {
    const suspicious = texts(definitions).filter(
      (text) => DRAFT_MARKER.test(text) || / {2}/.test(text) || text !== text.trim(),
    );
    expect(suspicious).toEqual([]);
  });
});

describe('kontrola spójności wykrywa błędy', () => {
  it.each<[string, Change, string]>([
    [
      'usuniętą regułę',
      (d) => {
        d.rules = d.rules.filter(({ id }) => id !== 'KSC-K-1');
      },
      'KSC-K-1',
    ],
    [
      'powtórzony rodzaj',
      (d) => {
        d.activities.push(first(d.activities));
      },
      'powtórzony identyfikator',
    ],
    [
      'nieznany organ',
      (d) => {
        first(d.activities).authority = 'XYZ';
      },
      '„XYZ” (authority)',
    ],
    [
      'nieznany reżim',
      (d) => {
        first(d.activities).regime = 'XYZ';
      },
      '„XYZ” (regime)',
    ],
    [
      'brak treści przepisu',
      (d) => {
        delete d.provisions['KSC art. 14'];
      },
      'brak treści przepisu „KSC art. 14”',
    ],
    [
      'nieznany akt',
      (d) => {
        first(d.rules).legalBasis.push('ABC art. 1');
      },
      '„ABC” (act)',
    ],
    [
      'nieznany znacznik w tekście',
      (d) => {
        d.messages.disclaimer += ' {SOMETHING}';
      },
      'nieznany znacznik {SOMETHING}',
    ],
    [
      'pusty tekst',
      (d) => {
        first(d.questions).text = ' ';
      },
      'pusty tekst',
    ],
    [
      'warunek od późniejszego pytania',
      (d) => {
        first(d.questions, ({ id }) => id === 'A1').condition = { question: 'C1', equals: 'YES' };
      },
      'późniejszego pytania C1',
    ],
    [
      'warunek od nieistniejącej odpowiedzi',
      (d) => {
        first(d.questions, ({ id }) => id === 'C1').condition = { question: 'A1', equals: 'XYZ' };
      },
      'nie ma odpowiedzi XYZ',
    ],
    [
      'nieznany warunek nazwany',
      (d) => {
        first(d.questions, ({ id }) => id === 'C1').condition = { named: 'XYZ' };
      },
      'nieznany warunek XYZ',
    ],
    [
      'nieznany operator',
      (d) => {
        first(d.questions, ({ id }) => id === 'C1').condition = { something: 1 } as never;
      },
      'niedozwolony operator „something”',
    ],
    [
      'odpowiedź „nie wiem” bez wariantów',
      (d) => {
        const question = first(d.questions, ({ id }) => id === 'C1');
        delete first(question.options ?? [], ({ code }) => code === 'DONT_KNOW').effect;
      },
      'warianty „nie wiem”',
    ],
    [
      'reżim bez kategorii',
      (d) => {
        const regime = first(d.regimes, ({ byCategory }) => byCategory !== undefined);
        delete (regime.byCategory as Record<string, unknown>).SMALL;
      },
      'brak kategorii',
    ],
    [
      'niepoprawną datę',
      (d) => {
        d.constants.dates.PENALTIES_FROM = '2028-02-30';
      },
      'stała PENALTIES_FROM',
    ],
    [
      'wariant obowiązku zasłonięty przez wcześniejszy',
      (d) => {
        const obligation = first(d.obligations, ({ variants }) => variants.length > 1);
        delete first(obligation.variants).condition;
      },
      'przesłania następne',
    ],
    [
      'sektor bez rodzajów',
      (d) => {
        d.activities = d.activities.filter(({ sector }) => sector !== 'CH');
      },
      'sektor CH: brak rodzajów',
    ],
  ])('%s', (_, change, description) => {
    expect(problemsAfter(change).join('\n')).toContain(description);
  });
});
