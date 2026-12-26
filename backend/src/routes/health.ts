import { Router, type Response } from 'express';
import type { HealthModel } from '../models/health.model.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res: Response<HealthModel>) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
});
