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
    .all(methodNotAllowed('GET'));

  return r;
}
