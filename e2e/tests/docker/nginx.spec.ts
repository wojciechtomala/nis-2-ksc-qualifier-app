import { expect, test } from '@shared/fixtures/app.fixture';

const SECURITY_HEADERS = {
  'content-security-policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
};

test.describe('Aplikacja w Dockerze', () => {
  for (const address of ['/', '/summary']) {
    test(`strona ${address} ma nagłówki bezpieczeństwa`, async ({ request }) => {
      const response = await request.get(address);

      expect(response.status()).toBe(200);
      expect(response.headers()).toMatchObject(SECURITY_HEADERS);
    });
  }

  test('serwer nie ujawnia wersji oprogramowania', async ({ request }) => {
    const headers = (await request.get('/')).headers();

    expect(headers['server']).toBe('nginx');
    expect(headers).not.toHaveProperty('x-powered-by');
  });

  test('zapytania do API trafiają przez nginx do backendu', async ({ request }) => {
    const response = await request.get('/api/v1/health');

    expect(await response.json()).toMatchObject({ status: 'ok' });
  });
});
