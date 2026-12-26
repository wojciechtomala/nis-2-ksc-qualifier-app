import { Router, type Response } from 'express';
import { definitions, examples, LAW_AS_OF, RULES_VERSION } from 'nis2-ksc-rules-engine';
import type { SurveyModel } from '../models/survey.model.js';

export const surveyRouter = Router();

surveyRouter.get('/', (_req, res: Response<SurveyModel>) => {
  res.set('Cache-Control', 'no-cache');
  res.json({ rulesVersion: RULES_VERSION, lawAsOf: LAW_AS_OF, definitions, examples });
});
