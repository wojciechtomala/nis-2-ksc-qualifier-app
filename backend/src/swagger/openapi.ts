import { definitions, formatDate, LAW_AS_OF, RULES_VERSION } from 'nis2-ksc-rules-engine';
import { AssessmentRequestModel, AssessmentResponseModel } from '../models/assessment.model.js';
import { ErrorModel, RulesVersionErrorModel, ServerErrorModel, ValidationErrorModel } from '../models/error.model.js';
import { EuroRateModel } from '../models/euro-rate.model.js';
import { HealthModel } from '../models/health.model.js';
import { SurveyModel } from '../models/survey.model.js';
import { assessmentRequestExamples, assessmentResponseExamples, euroRateExample } from './examples.js';
import { schemaRef } from './references.js';
import { schemas, type ModelSchema } from './schemas.js';

type Model = Parameters<typeof schemaRef>[0];

const { EuroRateQueryModel: euroRateQuery, ...models } = schemas;

const queryParameters = ({ properties = {}, required = [] }: Partial<ModelSchema> = {}) =>
  Object.entries(properties).map(([name, { description, example, ...schema }]) => ({
    name,
    in: 'query',
    required: required.includes(name),
    description,
    example,
    schema,
  }));

const jsonResponse = (model: Model, description: string, content: object = {}) => ({
  description,
  content: { 'application/json': { schema: schemaRef(model), ...content } },
});

const errorResponse = (description: string, error: string, model: Model = ErrorModel, details?: unknown) =>
  jsonResponse(model, description, { example: { error, details } });

const commonErrors = {
  429: errorResponse(
    'Zbyt wiele żądań z jednego adresu. Nagłówek `Retry-After` podaje, za ile sekund można spróbować ponownie',
    'Zbyt wiele żądań. Spróbuj ponownie później.',
  ),
  500: errorResponse('Nieoczekiwany błąd serwera', 'Wewnętrzny błąd serwera', ServerErrorModel),
};

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'API kwalifikatora NIS2/KSC',
    version: '1.0.0',
    description: [
      'Sprawdza, czy firma jest podmiotem kluczowym albo ważnym według ustawy o krajowym systemie cyberbezpieczeństwa, która wdraża dyrektywę NIS2. API niczego nie zapisuje.',
      `Stan prawny na ${formatDate(LAW_AS_OF)}, wersja reguł ${RULES_VERSION}. Wynik nie jest poradą prawną.`,
    ].join('\n\n'),
  },
  servers: [{ url: '/api/v1' }],
  security: [],
  tags: [
    { name: 'Ocena', description: 'Wynik dla podanych odpowiedzi' },
    { name: 'Ankieta', description: 'Pytania i reguły' },
    { name: 'Kurs euro', description: 'Przeliczenie obrotu i sumy bilansowej' },
    { name: 'Stan', description: 'Czy API działa' },
  ],
  paths: {
    '/assessment': {
      post: {
        tags: ['Ocena'],
        operationId: 'assess',
        summary: 'Oceń odpowiedzi z ankiety',
        description: `Sprawdza odpowiedzi i zwraca status podmiotu z podstawą prawną, terminami i obowiązkami. Żądanie może mieć najwyżej ${definitions.constants.limits.REQUEST_KB} kB.`,
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: schemaRef(AssessmentRequestModel), examples: assessmentRequestExamples },
          },
        },
        responses: {
          200: jsonResponse(AssessmentResponseModel, 'Wynik oceny', { examples: assessmentResponseExamples }),
          400: errorResponse(
            'Niepoprawny JSON, złe pola żądania albo błędne odpowiedzi',
            'Niepoprawne odpowiedzi w ankiecie',
            ValidationErrorModel,
            [{ field: 'H4', code: 'V-01', message: 'To pole jest wymagane.' }],
          ),
          409: errorResponse(
            'Ankieta korzysta z innej wersji reguł niż API',
            'Ankieta korzysta z innej wersji reguł. Odśwież stronę i oceń ponownie.',
            RulesVersionErrorModel,
            { rulesVersion: RULES_VERSION },
          ),
          413: errorResponse('Żądanie jest za duże', 'Żądanie jest zbyt duże'),
          ...commonErrors,
        },
      },
    },
    '/survey': {
      get: {
        tags: ['Ankieta'],
        operationId: 'getSurvey',
        summary: 'Pobierz ankietę',
        description:
          'Zwraca pytania, reguły i przykłady. Nagłówek `ETag` pozwala nie pobierać ich drugi raz: gdy reguły się nie zmieniły, API odpowiada kodem 304.',
        responses: {
          200: jsonResponse(SurveyModel, 'Ankieta z regułami'),
          304: { description: 'Reguły są takie same jak w kopii klienta' },
          ...commonErrors,
        },
      },
    },
    '/nbp-rate': {
      get: {
        tags: ['Kurs euro'],
        operationId: 'getEuroRate',
        summary: 'Pobierz średni kurs euro NBP',
        description:
          'Zwraca kurs z tabeli A z podanego dnia, a gdy tego dnia tabeli nie było, z ostatniej wcześniejszej.',
        parameters: queryParameters(euroRateQuery),
        responses: {
          200: jsonResponse(EuroRateModel, 'Kurs euro', { example: euroRateExample }),
          400: errorResponse('Zła data', 'Niepoprawne dane wejściowe', ValidationErrorModel, [
            { field: 'date', message: 'Podaj datę w formacie RRRR-MM-DD' },
          ]),
          502: errorResponse('NBP nie podał kursu', 'Nie udało się pobrać kursu z NBP. Wpisz kurs ręcznie.'),
          ...commonErrors,
        },
      },
    },
    '/health': {
      get: {
        tags: ['Stan'],
        operationId: 'getHealth',
        summary: 'Sprawdź, czy API działa',
        responses: { 200: jsonResponse(HealthModel, 'API działa'), ...commonErrors },
      },
    },
  },
  components: { schemas: models },
};
