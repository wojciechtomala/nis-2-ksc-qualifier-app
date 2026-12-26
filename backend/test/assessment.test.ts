import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { definitions, examples, LAW_AS_OF, RULES_VERSION, type Example } from 'nis2-ksc-rules-engine';
import { createApp } from '../src/app.js';

const app = createApp();

const example = (id: string): Example => {
  const found = examples.find((element) => element.id === id);
  if (found === undefined) throw new Error(`Brak przykładu ${id}`);
  return found;
};

const requestBody = ({ assessmentDate, answers }: Example) => ({
  rulesVersion: RULES_VERSION,
  assessmentDate,
  answers,
});
const assess = (body: object) => request(app).post('/api/v1/assessment').send(body);

describe('GET /api/v1/survey', () => {
  it('zwraca definicje ankiety z wersją reguł i stanem prawnym', async () => {
    const res = await request(app).get('/api/v1/survey');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ rulesVersion: RULES_VERSION, lawAsOf: LAW_AS_OF });
    expect(res.body.definitions).toEqual(definitions);
  });

  it('przy niezmienionych regułach odpowiada 304', async () => {
    const first = await request(app).get('/api/v1/survey');
    const second = await request(app)
      .get('/api/v1/survey')
      .set('If-None-Match', first.headers.etag ?? '');
    expect(second.status).toBe(304);
  });
});

describe('POST /api/v1/assessment', () => {
  it.each(examples)('$name → $status', async (element) => {
    const res = await assess(requestBody(element));
    expect(res.status).toBe(200);
    expect(res.body.result).toMatchObject({ status: element.status, rulesVersion: RULES_VERSION });
    expect(res.body.report.status.code).toBe(element.status);
    expect(res.body.warnings).toEqual([]);
  });

  it('podaje podstawę prawną z treścią przepisu', async () => {
    const { body } = await assess(requestBody(example('WATERWORKS')));
    expect(body.report.activities[0].rules[0].provisions).toContain('KSC art. 5 ust. 1 pkt 1');
    expect(body.report.provisions['KSC art. 5 ust. 1 pkt 1'].quote).toContain('załączniku nr 1');
  });

  it('nie odsyła nazwy podmiotu ani danych liczbowych', async () => {
    const { assessmentDate, answers } = example('WATERWORKS');
    const confidential = { ...answers, S1: 'Tajna Spółka', S2: 'Tajna rola', H4: 263.4, H5: 61234567, H6: 51234567 };
    const res = await assess({ rulesVersion: RULES_VERSION, assessmentDate, answers: confidential });
    expect(res.status).toBe(200);
    expect(res.text).not.toMatch(/Tajna|263[.,]4|61.?234.?567|51.?234.?567/);
    expect(res.body.result.sizeCategory).toBe('LARGE');
  });

  it('niepełne i niepoprawne odpowiedzi zwracają 400 ze wskazaniem pytań', async () => {
    const { answers, ...rest } = requestBody(example('WATERWORKS'));
    const { H4: _, ...withoutHeadcount } = answers;
    const res = await assess({ ...rest, answers: { ...withoutHeadcount, H3: '2026-02-30', UNKNOWN: 1 } });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Niepoprawne odpowiedzi w ankiecie');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        { field: 'H4', code: 'V-01', message: 'To pole jest wymagane.' },
        { field: 'H3', code: 'V-04', message: 'Data spoza dozwolonego zakresu.' },
        { field: 'UNKNOWN', code: 'V-02', message: 'Niedozwolona odpowiedź.' },
      ]),
    );
  });

  it('inna wersja reguł zwraca 409 z aktualną wersją', async () => {
    const res = await assess({ ...requestBody(example('BAKERY')), rulesVersion: '2020.1.1.1' });
    expect(res.status).toBe(409);
    expect(res.body.details).toEqual({ rulesVersion: RULES_VERSION });
  });

  it.each([
    ['2999-01-01', 'Data oceny nie może być z przyszłości'],
    ['2026-02-30', 'Podaj datę w formacie RRRR-MM-DD'],
    ['jutro', 'Podaj datę w formacie RRRR-MM-DD'],
    ['2026-04-02', 'Data spoza dozwolonego zakresu.'],
  ])('data oceny %s zwraca 400 z jednym komunikatem', async (assessmentDate, message) => {
    const res = await assess({ ...requestBody(example('BAKERY')), assessmentDate });
    expect(res.status).toBe(400);
    expect(res.body.details).toMatchObject([{ field: 'assessmentDate', message }]);
  });

  it.each([
    ['odpowiedzi w tablicy', { answers: [] }],
    ['odpowiedzi w tekście', { answers: 'YES' }],
    ['brak wersji reguł', { rulesVersion: undefined }],
    ['nadmiarowe pole', { user: 'x' }],
  ])('%s zwraca 400', async (_, change) => {
    const res = await assess({ ...requestBody(example('BAKERY')), ...change });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it.each([
    ['brak treści', undefined],
    ['pusty obiekt', {}],
    ['tablica zamiast obiektu', []],
  ])('%s zwraca 400 z komunikatem do każdego pola', async (_, body) => {
    const res = await request(app).post('/api/v1/assessment').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'Niepoprawne dane wejściowe',
      details: [
        { field: 'rulesVersion', message: 'Podaj wersję reguł' },
        { field: 'assessmentDate', message: 'Podaj datę w formacie RRRR-MM-DD' },
        { field: 'answers', message: 'Podaj odpowiedzi z ankiety' },
      ],
    });
  });

  it('wskazuje każde nieznane pole', async () => {
    const res = await assess({ ...requestBody(example('BAKERY')), user: 'x', constructor: {} });
    expect(res.status).toBe(400);
    expect(res.body.details).toEqual([
      { field: 'user', message: 'Nieznane pole' },
      { field: 'constructor', message: 'Nieznane pole' },
    ]);
  });

  it.each(['__proto__', 'constructor', 'toString'])('odpowiedź o kluczu %s zwraca 400 zamiast awarii', async (key) => {
    const { answers, ...rest } = requestBody(example('BAKERY'));
    const hostile = Object.fromEntries([...Object.entries(answers), [key, { polluted: true }]]);
    const res = await assess({ ...rest, answers: hostile });
    expect(res.status).toBe(400);
    expect(res.body.details).toMatchObject([{ field: key, code: 'V-02' }]);
  });

  it('zbyt duże żądanie zwraca 413', async () => {
    const res = await assess({ ...requestBody(example('BAKERY')), answers: { S1: 'x'.repeat(20_000) } });
    expect(res.status).toBe(413);
    expect(res.body.error).toBe('Żądanie jest zbyt duże');
  });
});
