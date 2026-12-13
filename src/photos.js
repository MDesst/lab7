import { randomUUID } from 'node:crypto';
import { writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import multer from 'multer';
import { ApiError } from './errors.js';

// Файл тримаємо в пам'яті (до 5 МБ), щоб перевірити вміст до запису на диск
export const uploadPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('photo');

// Тип визначаємо за першими байтами файлу, а не за тим, що повідомив клієнт
const SIGNATURES = [
  { mime: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: 'image/gif', ext: 'gif', test: (b) => b.subarray(0, 4).toString('latin1') === 'GIF8' },
  { mime: 'image/webp', ext: 'webp', test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
];

export function detectImage(file) {
  const type = SIGNATURES.find((s) => file.buffer.length >= 12 && s.test(file.buffer));
  if (!type) throw new ApiError(400, 'NOT_AN_IMAGE', 'Фото має бути зображенням JPEG, PNG, GIF або WebP');
  return type;
}

// Ім'я файлу генерує сервер: ім'я від клієнта не потрапляє у шлях (захист від ../)
export async function savePhoto(dir, file) {
  const { mime, ext } = detectImage(file);
  const name = `${randomUUID()}.${ext}`;
  await writeFile(join(dir, name), file.buffer);
  return { name, mime };
}

export const removePhoto = (dir, name) => (name ? rm(join(dir, name), { force: true }) : undefined);
