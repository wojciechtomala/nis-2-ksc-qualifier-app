import { Router } from 'express';
import { surveyRouter } from './survey.js';
import { healthRouter } from './health.js';
import { assessmentRouter } from './assessment.js';
import { nbpRateRouter } from './nbp-rate.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/survey', surveyRouter);
apiRouter.use('/assessment', assessmentRouter);
apiRouter.use('/nbp-rate', nbpRateRouter);
