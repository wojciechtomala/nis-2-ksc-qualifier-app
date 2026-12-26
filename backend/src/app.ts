import 'reflect-metadata';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import { definitions } from 'nis2-ksc-rules-engine';
import { env, corsOrigins } from './config/env.js';
import { logger } from './config/logger.js';
import { docsRouter } from './routes/docs.js';
import { apiRouter } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errors.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: corsOrigins, methods: ['GET', 'POST'] }));
  app.use(express.json({ limit: `${definitions.constants.limits.REQUEST_KB}kb` }));
  if (env.NODE_ENV !== 'test') app.use(pinoHttp({ logger }));

  app.use('/api/docs', docsRouter);

  app.use(
    '/api',
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Zbyt wiele żądań. Spróbuj ponownie później.' },
    }),
  );

  app.use('/api/v1', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
