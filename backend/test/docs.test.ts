import { Ajv2020 } from 'ajv/dist/2020.js';
import express from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import request, { type Response } from 'supertest';
import { isValidDate } from 'nis2-ksc-rules-engine';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/errors.js';
import { assessmentRequestExamples, assessmentResponseExamples, euroRateExample } from '../src/swagger/examples.js';
import { openApiDocument } from '../src/swagger/openapi.js';

interface Content {
  schema: { $ref: string };
  example?: unknown;
}

interface Operation {
  responses: Record<string, { description: string; content?: { 'application/json': Content } }>;
}

const app = createApp();
const { components } = openApiDocument;
const paths: Record<string, Record<string, Operation>> = openApiDocument.paths;
const assessment = openApiDocument.paths['/assessment'].post;
const { schema: requestSchema } = assessment.requestBody.content['application/json'];
const { schema: responseSchema } = assessment.responses[200].content['application/json'];

const ajv = new Ajv2020({
  allErrors: true,
  keywords: ['components'],
  formats: { date: isValidDate, 'date-time': (value) => !Number.isNaN(Date.parse(value)), uri: URL.canParse },
}).addSchema({ $id: 'openapi', components });

function schemaErrors({ $ref }: Content['schema'], data: unknown) {
  const validate = ajv.compile({ $ref: `openapi${$ref}` });
  validate(data);
  return validate.errors ?? [];
}

const correctRequest = assessmentRequestExamples.WATERWORKS?.value;
const { H4: _, ...answersWithoutHeadcount } = correctRequest?.answers ?? {};

const get = (path: string) => request(app).get(`/api/v1${path}`);
const assess = (body?: object) => request(app).post('/api/v1/assessment').send(body);

function euroRate(date: string, nbp: typeof fetch) {
  vi.stubGlobal('fetch', nbp);
  return get('/nbp-rate').query({ date });
}

const { tableNumber: no, tableDate: effectiveDate, rate: mid } = euroRateExample;
const nbpAnswer = async () => globalThis.Response.json({ rates: [{ no, effectiveDate, mid }] });
const nbpFailure = async () => globalThis.Response.error();

async function overLimit() {
  const limited = createApp();
  for (let sent = 0; sent < env.RATE_LIMIT_MAX; sent++) await request(limited).get('/api/v1/health');
  return request(limited).get('/api/v1/health');
}

function unexpectedError() {
  const broken = express();
  broken.get('/', () => {
    throw new Error('Awaria');
  });
  return request(broken.use(errorHandler)).get('/');
}

const requests: Record<string, () => PromiseLike<Response>> = {
  'post /assessment 200': () => assess(correctRequest),
  'post /assessment 400': () => assess({ ...correctRequest, answers: answersWithoutHeadcount }),
  'post /assessment 409': () => assess({ ...correctRequest, rulesVersion: '2020.1.1.1' }),
  'post /assessment 413': () => assess({ ...correctRequest, answers: { S1: 'x'.repeat(20_000) } }),
  'get /survey 200': () => get('/survey'),
  'get /nbp-rate 200': () => euroRate(euroRateExample.date, nbpAnswer),
  'get /nbp-rate 400': () => euroRate('31.12.2025', nbpAnswer),
  'get /nbp-rate 502': () => euroRate('2025-12-30', nbpFailure),
  'get /health 200': () => get('/health'),
  429: overLimit,
  500: unexpectedError,
};

const documentedResponses = Object.entries(paths).flatMap(([path, operations]) =>
  Object.entries(operations).flatMap(([method, { responses }]) =>
    Object.entries(responses).flatMap(([status, { content }]) =>
      content ? [{ operation: `${method} ${path}`, status: Number(status), ...content['application/json'] }] : [],
    ),
  ),
);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Swagger', () => {
  it('strona otwiera się pod /api/docs i wczytuje opis API', async () => {
    const page = await request(app).get('/api/docs').redirects(1);
    expect(page.status).toBe(200);
    expect(page.text).toContain('<title>API kwalifikatora NIS2/KSC</title>');
    const script = await request(app).get('/api/docs/swagger-ui-init.js');
    expect(script.text).toContain('"swaggerUrl": "openapi.json"');
    const document = await request(app).get('/api/docs/openapi.json');
    expect(document.body).toMatchObject({ openapi: '3.1.0', info: openApiDocument.info });
  });

  it('przeglądarka nie zamienia adresów strony na HTTPS, bo lokalnie działa ona przez HTTP', async () => {
    const { headers } = await request(app).get('/api/docs/');
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
  });

  it('każde pole modeli ma opis', () => {
    const fields = Object.entries(components.schemas).flatMap(([model, { properties }]) =>
      Object.entries(properties).map(([field, { description }]) => ({ name: `${model}.${field}`, description })),
    );
    expect(fields.filter(({ description }) => !description).map(({ name }) => name)).toEqual([]);
  });

  it.each(Object.entries(assessmentRequestExamples))('przykład %s zwraca opisany wynik', async (id, { value }) => {
    expect(schemaErrors(requestSchema, value)).toEqual([]);
    const res = await assess(value);
    expect(schemaErrors(responseSchema, res.body)).toEqual([]);
    expect(res.body).toEqual(assessmentResponseExamples[id]?.value);
  });

  it('opis wymaga tych samych pól co API', async () => {
    const { body } = await assess({});
    expect(schemaErrors(requestSchema, {}).map(({ params }) => params.missingProperty)).toEqual(
      body.details.map(({ field }: { field: string }) => field),
    );
  });

  it.each(documentedResponses)('$operation $status: odpowiedź API zgadza się z opisem', async (documented) => {
    const { operation, status, schema, example } = documented;
    const send = requests[`${operation} ${status}`] ?? requests[status];
    const res = await send?.();
    expect(res?.status).toBe(status);
    expect(schemaErrors(schema, res?.body)).toEqual([]);
    expect(res?.body).toEqual(example ?? res?.body);
  });
});
