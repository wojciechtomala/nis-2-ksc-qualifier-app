import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('API: szkielet', () => {
  it('GET /api/v1/health zwraca 200 i status ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1/health/ready zwraca 503, gdy brak połączenia z bazą', async () => {
    const res = await request(app).get('/api/v1/health/ready');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'not_ready', database: 'disconnected' });
  });

  it('nieznana ścieżka zwraca 404 z czytelnym komunikatem', async () => {
    const res = await request(app).get('/api/v1/nie-istnieje');
    expect(res.status).toBe(404);
    expect(res.body.error).toContain('Nie znaleziono');
  });

  it('niepoprawny JSON zwraca 400 zamiast awarii', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"zly json');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/JSON/);
  });

  it('ustawia nagłówki bezpieczeństwa i ukrywa x-powered-by', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
