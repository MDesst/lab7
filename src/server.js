import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Command } from 'commander';

// Аргументи командного рядка: усі три обов'язкові, інакше commander завершує програму з помилкою
const program = new Command()
  .name('inventory')
  .requiredOption('-h, --host <address>', 'адреса сервера')
  .requiredOption('-p, --port <number>', 'порт сервера')
  .requiredOption('-c, --cache <path>', 'директорія для файлів фото')
  .helpOption('--help', 'показати довідку')
  .parse();

const { host, port, cache } = program.opts();
const photoDir = resolve(cache);
mkdirSync(photoDir, { recursive: true }); // створюємо директорію, якщо її ще немає

const { createApp } = await import('./app.js'); // після перевірки аргументів
const { db } = await import('./db.js');
await db.one('SELECT 1 AS ok'); // сервер стартує лише з робочою базою

createApp(photoDir).listen(Number(port), host, () => {
  console.log(`Сервер: http://${host}:${port}, Swagger UI: /docs, фото: ${photoDir}`);
});
