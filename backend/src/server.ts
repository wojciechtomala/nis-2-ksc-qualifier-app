import { checkDefinitions, RULES_VERSION } from 'nis2-ksc-rules-engine';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDatabase, disconnectDatabase } from './db/mongo.js';

async function main() {
  const problems = checkDefinitions();
  if (problems.length > 0) throw new Error(`Niespójne reguły kwalifikatora: ${problems.join('; ')}`);
  logger.info(`Reguły kwalifikatora w wersji ${RULES_VERSION}`);

  await connectDatabase();

  const server = createApp().listen(env.PORT, () => {
    logger.info(`API nasłuchuje na porcie ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal}: zamykanie serwera…`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  logger.fatal({ err }, 'Nie udało się uruchomić aplikacji');
  process.exit(1);
});
