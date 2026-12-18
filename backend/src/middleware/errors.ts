import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Nie znaleziono zasobu: ${req.method} ${req.path}`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Niepoprawne dane wejściowe',
      details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Treść żądania nie jest poprawnym JSON-em' });
    return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Żądanie jest zbyt duże' });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, ...(err.details ? { details: err.details } : {}) });
    return;
  }

  logger.error({ err }, 'Nieobsłużony błąd');
  res.status(500).json({
    error: 'Wewnętrzny błąd serwera',
    ...(env.NODE_ENV === 'development' && err instanceof Error ? { debug: err.message } : {}),
  });
};
