import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 3000;

mongoose.set('strictQuery', true);

mongoose.connection.on('connected', () => logger.info('MongoDB: połączono'));
mongoose.connection.on('disconnected', () => logger.warn('MongoDB: rozłączono'));
mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB: błąd połączenia'));

export async function connectDatabase(uri: string = env.MONGODB_URI): Promise<typeof mongoose> {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    } catch (err) {
      logger.warn({ attempt, maxRetries: MAX_RETRIES }, 'MongoDB: nieudana próba połączenia');
      if (attempt === MAX_RETRIES) throw err;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
  throw new Error('Nie udało się połączyć z MongoDB');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

const STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function databaseState(): string {
  return STATES[mongoose.connection.readyState] ?? 'unknown';
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
