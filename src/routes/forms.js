import { Router } from 'express';
import { db } from '../db.js';
import { ApiError } from '../errors.js';
import { parseId, parseName, parseDescription } from '../validation.js';
import { uploadPhoto, savePhoto } from '../photos.js';
import { toItem, findItem, methodNotAllowed } from '../items.js';
import { itemPage } from '../pages.js';

export function formsRouter(photoDir) {
  const r = Router();

  // Реєстрація: форма з файлом надходить як multipart/form-data, її розбирає multer
  r.route('/register')
    .post(uploadPhoto, async (req, res) => {
      const body = req.body ?? {};
      const name = parseName(body.inventory_name, { required: true });
      const description = parseDescription(body.description) ?? '';
      const photo = req.file?.size ? await savePhoto(photoDir, req.file) : null; // фото не обов'язкове
      const row = await db.one(
        'INSERT INTO items (name, description, photo_file, photo_mime) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, description, photo?.name ?? null, photo?.mime ?? null],
      );
      const item = toItem(req, row);
      res.status(201).location(`/inventory/${item.id}`);
      res.format({
        json: () => res.json(item),
        html: () => res.send(itemPage('Річ зареєстровано', item)),
      });
    })
    .all(methodNotAllowed('POST'));

  return r;
}
