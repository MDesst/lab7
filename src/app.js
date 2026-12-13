import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { ApiError } from './errors.js';
import { inventoryRouter } from './routes/inventory.js';
import { formsRouter } from './routes/forms.js';
import { errorPage } from './pages.js';

// Документація читається з openapi.yaml при старті; nodemon перезапускає сервер, коли файл змінюється
const spec = YAML.parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'));

export function createApp(photoDir) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json()); // application/json (PATCH)
  // multipart/form-data розбирає multer у маршрутах, query рядка пошуку — сам Express

  app.use(express.static(fileURLToPath(new URL('../public', import.meta.url)))); // RegisterForm.html, SearchForm.html
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.use(formsRouter(photoDir));
  app.use('/inventory', inventoryRouter(photoDir));

  app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Ресурс не знайдено')));

  // Єдиний формат помилки для всіх операцій: { error: { code, message } }
  app.use((err, req, res, next) => {
    let error = err;
    if (err instanceof multer.MulterError) {
      error = err.code === 'LIMIT_FILE_SIZE'
        ? new ApiError(413, 'FILE_TOO_LARGE', 'Фото більше за 5 МБ')
        : new ApiError(400, 'INVALID_UPLOAD', `Некоректне завантаження файлу (${err.code})`);
    } else if (err.type === 'entity.parse.failed') {
      error = new ApiError(400, 'INVALID_JSON', 'Некоректний JSON у тілі запиту');
    } else if (!(err instanceof ApiError)) {
      console.error(err);
      error = new ApiError(500, 'INTERNAL_ERROR', 'Внутрішня помилка сервера');
    }
    const body = { error: { code: error.code, message: error.message } };
    res.status(error.status).format({
      json: () => res.json(body),
      html: () => res.send(errorPage(error.status, body.error)),
      default: () => res.json(body),
    });
  });
  return app;
}
