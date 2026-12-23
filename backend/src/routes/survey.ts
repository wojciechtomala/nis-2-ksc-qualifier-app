import { Router } from 'express';
import { definitions, examples, LAW_AS_OF, RULES_VERSION } from 'nis2-ksc-rules-engine';

export const surveyRouter = Router();

surveyRouter.get('/', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.json({ rulesVersion: RULES_VERSION, lawAsOf: LAW_AS_OF, definitions, examples });
});
