import { Router, type Response } from 'express';
import { EuroRateQueryModel, type EuroRateModel } from '../models/euro-rate.model.js';
import { euroRate } from '../services/nbp.js';
import { validate } from '../validators/model.validator.js';

export const nbpRateRouter = Router();

nbpRateRouter.get('/', async (req, res: Response<EuroRateModel>) => {
  const { date } = validate(EuroRateQueryModel, { date: req.query.date });
  res.json(await euroRate(date));
});
