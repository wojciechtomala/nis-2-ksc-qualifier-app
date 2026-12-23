import { Router } from 'express';
import { z } from 'zod';
import { formatDate } from 'nis2-ksc-rules-engine';
import { euroRate, FIRST_TABLE_DATE, todayInPoland } from '../services/nbp.js';
import { isoDate } from './schemas.js';

const rateQuery = z.object({
  date: isoDate
    .refine((date) => date >= FIRST_TABLE_DATE, {
      message: `NBP udostępnia kursy od ${formatDate(FIRST_TABLE_DATE)}`,
    })
    .refine((date) => date <= todayInPoland(), { message: 'Data nie może być z przyszłości' }),
});

export const nbpRateRouter = Router();

nbpRateRouter.get('/', async (req, res) => {
  const { date } = rateQuery.parse(req.query);
  res.json(await euroRate(date));
});
