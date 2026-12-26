import { defineConfig, devices } from '@playwright/test';
import { DOCKER } from '@shared/constants/docker.constants';
import config from './playwright.config';

const APP_URL = `http://localhost:${DOCKER.frontendPort}`;

export default defineConfig({
  ...config,
  globalTeardown: './shared/setup/docker.teardown.ts',
  projects: [
    ...(config.projects ?? []),
    { name: 'docker', testMatch: 'docker/**', use: devices['Desktop Chrome'] },
  ],
  use: { ...config.use, baseURL: APP_URL },
  webServer: {
    name: 'docker',
    command: `${DOCKER.compose} up --build`,
    cwd: '..',
    env: {
      BACKEND_HOST_PORT: DOCKER.backendPort,
      FRONTEND_HOST_PORT: DOCKER.frontendPort,
      LOG_LEVEL: 'error',
      RATE_LIMIT_MAX: '100000',
    },
    gracefulShutdown: { signal: 'SIGINT', timeout: 30_000 },
    timeout: 600_000,
    url: `${APP_URL}/api/v1/health`,
  },
});
