import { join } from 'node:path';
import { Router } from 'express';
import { db } from '../db.js';
import { ApiError } from '../errors.js';
import { parseId, parseName, parseDescription } from '../validation.js';
import { uploadPhoto, savePhoto, removePhoto } from '../photos.js';
import { toItem, findItem, methodNotAllowed } from '../items.js';

export function inventoryRouter(photoDir) {
  const r = Router();

  r.route('/')
    .get(async (req, res) => {
      const rows = await db.any('SELECT * FROM items ORDER BY id');
      res.json(rows.map((row) => toItem(req, row)));
    })
    .all(methodNotAllowed('GET'));

  r.route('/:id')
    .get(async (req, res) => res.json(toItem(req, await findItem(parseId(req.params.id)))))
    .patch(async (req, res) => {
      const id = parseId(req.params.id);
      if (!req.is('application/json')) throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Очікується application/json');
      const name = parseName(req.body.inventory_name, { required: false });
      const description = parseDescription(req.body.description);
      if (name === undefined && description === undefined) {
        throw new ApiError(400, 'NOTHING_TO_UPDATE', 'Передайте inventory_name та/або description');
      }
      const row = await db.oneOrNone(
        `UPDATE items SET name = COALESCE($2, name), description = COALESCE($3, description), updated_at = now()
         WHERE id = $1 RETURNING *`,
        [id, name ?? null, description ?? null],
      );
      if (!row) throw new ApiError(404, 'NOT_FOUND', 'Річ не знайдено');
      res.json(toItem(req, row));
    })
    .delete(async (req, res) => {
      const row = await db.oneOrNone('DELETE FROM items WHERE id = $1 RETURNING photo_file', [parseId(req.params.id)]);
      if (!row) throw new ApiError(404, 'NOT_FOUND', 'Річ не знайдено');
      await removePhoto(photoDir, row.photo_file); // фото без речі нікому не потрібне
      res.status(204).end();
    })
    .all(methodNotAllowed('GET, PATCH, DELETE'));

  r.route('/:id/photo')
    .get(async (req, res) => {
      const item = await findItem(parseId(req.params.id));
      if (!item.photo_file) throw new ApiError(404, 'PHOTO_NOT_FOUND', 'У речі ще немає фото');
      res.set({ 'Content-Disposition': 'inline', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
      res.type(item.photo_mime).sendFile(join(photoDir, item.photo_file));
    })
    .put(uploadPhoto, async (req, res) => {
      const id = parseId(req.params.id);
      if (!req.file) throw new ApiError(400, 'PHOTO_REQUIRED', 'Передайте файл у полі photo (multipart/form-data)');
      const old = await findItem(id);
      const photo = await savePhoto(photoDir, req.file);
      const row = await db.one(
        'UPDATE items SET photo_file = $2, photo_mime = $3, updated_at = now() WHERE id = $1 RETURNING *',
        [id, photo.name, photo.mime],
      );
      await removePhoto(photoDir, old.photo_file); // старе фото видаляємо лише після успішної заміни
      res.json(toItem(req, row));
    })
    .all(methodNotAllowed('GET, PUT'));

  return r;
}
