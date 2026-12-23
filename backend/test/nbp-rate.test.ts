import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();
const nbp = vi.fn<typeof fetch>();

const rateFor = (query: Record<string, string>) => request(app).get('/api/v1/nbp-rate').query(query);

const rates = (...list: [no: string, effectiveDate: string, mid: number][]) =>
  Response.json({
    table: 'A',
    currency: 'euro',
    code: 'EUR',
    rates: list.map(([no, effectiveDate, mid]) => ({ no, effectiveDate, mid })),
  });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T23:30:00Z') });
  vi.stubGlobal('fetch', nbp);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  nbp.mockReset();
});

describe('GET /api/v1/nbp-rate', () => {
  it('podaje średni kurs euro z tabeli z dnia bilansowego', async () => {
    nbp.mockResolvedValueOnce(rates(['249/A/NBP/2025', '2025-12-29', 4.21], ['251/A/NBP/2025', '2025-12-31', 4.2267]));
    const res = await rateFor({ date: '2025-12-31' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      date: '2025-12-31',
      rate: 4.2267,
      tableDate: '2025-12-31',
      tableNumber: '251/A/NBP/2025',
    });
  });

  it('w dzień bez tabeli podaje kurs z ostatniej wcześniejszej tabeli', async () => {
    nbp.mockResolvedValueOnce(rates(['124/A/NBP/2026', '2026-06-25', 4.25], ['125/A/NBP/2026', '2026-06-26', 4.26]));
    const res = await rateFor({ date: '2026-06-28' });
    expect(res.body).toMatchObject({ date: '2026-06-28', rate: 4.26, tableDate: '2026-06-26' });
    expect(nbp.mock.calls[0]?.[0]).toBe(
      'https://api.nbp.pl/api/exchangerates/rates/a/eur/2026-06-14/2026-06-28/?format=json',
    );
  });

  it('nie pyta NBP ponownie o kurs z minionego dnia', async () => {
    nbp.mockResolvedValueOnce(rates(['61/A/NBP/2026', '2026-03-31', 4.27]));
    const first = await rateFor({ date: '2026-03-31' });
    const second = await rateFor({ date: '2026-03-31' });
    expect(second.body).toEqual(first.body);
    expect(nbp).toHaveBeenCalledTimes(1);
  });

  it('o dzisiejszy kurs pyta za każdym razem, bo tabela mogła się dopiero ukazać', async () => {
    nbp.mockResolvedValueOnce(rates(['249/A/NBP/2026', '2026-12-23', 4.2]));
    nbp.mockResolvedValueOnce(rates(['250/A/NBP/2026', '2026-12-24', 4.3]));
    expect((await rateFor({ date: '2026-12-24' })).body).toMatchObject({ rate: 4.2, tableDate: '2026-12-23' });
    expect((await rateFor({ date: '2026-12-24' })).body).toMatchObject({ rate: 4.3, tableDate: '2026-12-24' });
  });

  it('nie prosi NBP o dane sprzed pierwszej tabeli', async () => {
    nbp.mockResolvedValueOnce(rates(['1/A/NBP/2002', '2002-01-02', 3.5]));
    expect((await rateFor({ date: '2002-01-04' })).status).toBe(200);
    expect(nbp.mock.calls[0]?.[0]).toContain('/2002-01-02/2002-01-04/');
  });

  it.each([
    ['brak daty', {}, 'Podaj datę w formacie RRRR-MM-DD'],
    ['inny format', { date: '31.12.2025' }, 'Podaj datę w formacie RRRR-MM-DD'],
    ['dzień, którego nie ma', { date: '2026-02-30' }, 'Podaj datę w formacie RRRR-MM-DD'],
    ['data sprzed pierwszej tabeli', { date: '2002-01-01' }, 'NBP udostępnia kursy od 2 stycznia 2002 r.'],
    ['data z przyszłości', { date: '2026-12-25' }, 'Data nie może być z przyszłości'],
  ])('%s: zwraca 400 i nie pyta NBP', async (_name, query, message) => {
    const res = await rateFor(query);
    expect(res.status).toBe(400);
    expect(res.body.details).toEqual([{ field: 'date', message }]);
    expect(nbp).not.toHaveBeenCalled();
  });

  it.each<[string, () => Promise<Response>]>([
    ['błąd serwera NBP', async () => new Response(rates(['1/A/NBP/2026', '2026-09-30', 4.2]).body, { status: 500 })],
    ['brak połączenia', () => Promise.reject(new TypeError('fetch failed'))],
    ['odpowiedź, która nie jest JSON-em', async () => new Response('<html></html>')],
    ['odpowiedź bez kursu', async () => rates()],
    ['odpowiedź w innym formacie', async () => Response.json({ rates: [{ mid: '4,20' }] })],
  ])('%s: zwraca 502 z prośbą o ręczne wpisanie kursu', async (_name, answer) => {
    nbp.mockImplementationOnce(answer);
    const res = await rateFor({ date: '2026-09-30' });
    expect(res.status).toBe(502);
    expect(res.body).toEqual({ error: 'Nie udało się pobrać kursu z NBP. Wpisz kurs ręcznie.' });
  });

  it('po awarii NBP kolejne zapytanie znów pobiera kurs', async () => {
    nbp.mockRejectedValueOnce(new TypeError('fetch failed'));
    nbp.mockResolvedValueOnce(rates(['190/A/NBP/2026', '2026-10-01', 4.24]));
    expect((await rateFor({ date: '2026-10-01' })).status).toBe(502);
    expect((await rateFor({ date: '2026-10-01' })).status).toBe(200);
  });
});
