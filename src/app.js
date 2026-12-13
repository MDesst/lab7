import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { ApiError } from './errors.js';

// Документація читається з openapi.yaml при старті
const spec = YAML.parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'));

export function createApp(photoDir) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json()); // application/json (PATCH)

  app.use(express.static(fileURLToPath(new URL('../public', import.meta.url)))); // RegisterForm.html, SearchForm.html
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

  app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Ресурс не знайдено')));

  // Єдиний формат помилки для всіх операцій: { error: { code, message } }
  app.use((err, req, res, next) => {
    const error = err instanceof ApiError ? err : new ApiError(500, 'INTERNAL_ERROR', 'Внутрішня помилка сервера');
    if (!(err instanceof ApiError)) console.error(err);
    res.status(error.status).json({ error: { code: error.code, message: error.message } });
  });
  return app;
}
