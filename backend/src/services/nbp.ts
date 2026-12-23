import { z } from 'zod';
import { logger } from '../config/logger.js';
import { HttpError } from '../middleware/errors.js';

export interface EuroRate {
  date: string;
  rate: number;
  tableDate: string;
  tableNumber: string;
}

const RATES_URL = 'https://api.nbp.pl/api/exchangerates/rates/a/eur';
const TIMEOUT_MS = 5000;
const DAY_MS = 24 * 60 * 60 * 1000;
const LOOKBACK_DAYS = 14;

export const FIRST_TABLE_DATE = '2002-01-02';

const ratesResponse = z.object({
  rates: z.array(z.object({ no: z.string(), effectiveDate: z.string(), mid: z.number().positive() })),
});

const pastRates = new Map<string, EuroRate>();

export function todayInPoland(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
}

async function fetchRate(date: string): Promise<EuroRate> {
  const lookback = new Date(Date.parse(date) - LOOKBACK_DAYS * DAY_MS).toISOString().slice(0, 10);
  const from = lookback < FIRST_TABLE_DATE ? FIRST_TABLE_DATE : lookback;
  const response = await fetch(`${RATES_URL}/${from}/${date}/?format=json`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`NBP odpowiedział kodem ${response.status}`);
  const latest = ratesResponse.parse(await response.json()).rates.at(-1);
  if (!latest) throw new Error('NBP nie podał żadnego kursu');
  return { date, rate: latest.mid, tableDate: latest.effectiveDate, tableNumber: latest.no };
}

export async function euroRate(date: string): Promise<EuroRate> {
  const known = pastRates.get(date);
  if (known) return known;
  try {
    const rate = await fetchRate(date);
    if (date < todayInPoland()) pastRates.set(date, rate);
    return rate;
  } catch (err) {
    logger.warn({ err, date }, 'Nie udało się pobrać kursu euro z NBP');
    throw new HttpError(502, 'Nie udało się pobrać kursu z NBP. Wpisz kurs ręcznie.');
  }
}
