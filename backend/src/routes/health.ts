import { Router } from 'express';
import { databaseState, isDatabaseConnected } from '../db/mongo.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
});

healthRouter.get('/ready', (_req, res) => {
  const ready = isDatabaseConnected();
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not_ready', database: databaseState() });
});
