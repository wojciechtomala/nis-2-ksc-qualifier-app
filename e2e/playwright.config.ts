import { defineConfig, devices } from '@playwright/test';

const API_PORT = 3100;
const APP_PORT = 4300;
const OTHER_ENVIRONMENTS = ['docker/**', 'mobile/**'];

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', testIgnore: OTHER_ENVIRONMENTS, use: devices['Desktop Chrome'] },
    { name: 'firefox', testIgnore: OTHER_ENVIRONMENTS, use: devices['Desktop Firefox'] },
    { name: 'webkit', testIgnore: OTHER_ENVIRONMENTS, use: devices['Desktop Safari'] },
    { name: 'mobile-chrome', testMatch: 'mobile/**', use: devices['Pixel 7'] },
    { name: 'mobile-safari', testMatch: 'mobile/**', use: devices['iPhone 15'] },
  ],
  webServer: [
    {
      name: 'api',
      command: 'npm run build && npm start',
      cwd: '../backend',
      env: { LOG_LEVEL: 'error', PORT: String(API_PORT), RATE_LIMIT_MAX: '100000' },
      url: `http://localhost:${API_PORT}/api/v1/health`,
      stdout: 'pipe',
      timeout: 120_000,
    },
    {
      name: 'form',
      command: `npm start -- --configuration production --port ${APP_PORT} --proxy-config ../../e2e/proxy.conf.json --no-watch --no-live-reload`,
      cwd: '../frontend/nis2-ksc-qualifier',
      env: { NG_BUILD_OPTIMIZE_CHUNKS: 'false' },
      url: `http://localhost:${APP_PORT}`,
      stdout: 'pipe',
      timeout: 180_000,
    },
  ],
});
