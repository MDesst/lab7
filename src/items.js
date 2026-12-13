import { db } from './db.js';
import { ApiError } from './errors.js';

const baseUrl = (req) => `${req.protocol}://${req.get('host')}`;

// Представлення речі для клієнта: замість імені файлу — посилання на підресурс photo
export const toItem = (req, row, { withPhoto = true } = {}) => ({
  id: Number(row.id),
  inventory_name: row.name,
  description: row.description,
  ...(withPhoto && { photo_url: row.photo_file ? `${baseUrl(req)}/inventory/${row.id}/photo` : null }),
  created_at: row.created_at,
  updated_at: row.updated_at,
});

export async function findItem(id) {
  const row = await db.oneOrNone('SELECT * FROM items WHERE id = $1', [id]);
  if (!row) throw new ApiError(404, 'NOT_FOUND', 'Річ не знайдено');
  return row;
}

// Для існуючого шляху з непідтримуваним методом: 405 і заголовок Allow замість 404
export const methodNotAllowed = (allow) => (req, res, next) => {
  res.set('Allow', allow);
  next(new ApiError(405, 'METHOD_NOT_ALLOWED', `Метод ${req.method} не підтримується; дозволено: ${allow}`));
};
