import { Router } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from '../swagger/openapi.js';

const page = swaggerUi.setup(null, {
  customSiteTitle: 'API kwalifikatora NIS2/KSC',
  customCss: '.swagger-ui .topbar { display: none }',
  swaggerUrl: 'openapi.json',
  swaggerOptions: { defaultModelsExpandDepth: 0, tryItOutEnabled: true },
});

export const docsRouter = Router();

docsRouter.use(helmet.contentSecurityPolicy({ directives: { upgradeInsecureRequests: null } }));
docsRouter.get('/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});
docsRouter.use(swaggerUi.serve);
docsRouter.get('/', page);
