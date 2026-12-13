# Сервіс інвентаризації (лабораторна робота №7)

Облік речей кафедри: назва, опис і фото. Express.js 5 + PostgreSQL, усе працює в Docker.

## Запуск
1. `cp .env.sample .env` і задати власний пароль у `POSTGRES_PASSWORD`.
2. `docker compose up --build`
3. Форми: http://localhost:8080/RegisterForm.html і http://localhost:8080/SearchForm.html
4. Документація Swagger UI: http://localhost:8080/docs

Сервер у контейнері запускається через `nodemon` з інспектором Node.js (`--inspect=0.0.0.0:9229`,
порт опубліковано лише на `127.0.0.1:9229`): зміна файлу в `src/` перезапускає сервер без перезбирання образу.

Аргументи командного рядка (усі обов'язкові, у контейнері беруться з `.env`):

| Аргумент | Значення |
|---|---|
| `-h, --host <address>` | адреса сервера (`HOST`) |
| `-p, --port <number>` | порт (`PORT`) |
| `-c, --cache <path>` | директорія для фото (`CACHE_DIR`), створюється під час запуску |

## Postman
Колекція `collection.json`: адреса сервера — змінна колекції `baseUrl`, файли для завантаження лежать у `samples/`
(у запитах вказано шлях `C:\Users\Acer\Desktop\lab7\samples\...`; на іншому комп'ютері його треба змінити).
Запити виконуються по черзі (Run collection): перший POST /register зберігає `itemId`.

## Таблиця API

Ресурс — річ `/inventory/{id}`, фото — її підресурс `/inventory/{id}/photo`. JSON про річ містить посилання на фото
(`photo_url`), а не саме зображення. `id`, `photo_url`, `created_at`, `updated_at` формує лише сервер.

| Дія | Метод і шлях | Тіло запиту / параметри | Успіх | Помилки |
|---|---|---|---|---|
| Форма реєстрації | GET /RegisterForm.html | — | 200 text/html | — |
| Форма пошуку | GET /SearchForm.html | — | 200 text/html | — |
| Зареєструвати річ | POST /register | multipart/form-data: `inventory_name` (string, обов.), `description` (string), `photo` (файл JPEG/PNG/GIF/WebP ≤ 5 МБ, необов.) | 201 + Location `/inventory/{id}`; Item (JSON) або HTML-сторінка для браузера | 400, 405, 413 |
| Перелік речей | GET /inventory | — | 200, масив Item | 405 |
| Одна річ | GET /inventory/{id} | path: `id` (ціле ≥ 1) | 200, Item | 400, 404 |
| Змінити назву/опис | PATCH /inventory/{id} | application/json: `inventory_name` і/або `description` | 200, Item | 400, 404, 415 |
| Видалити річ | DELETE /inventory/{id} | path: `id` | 204 без тіла | 400, 404 |
| Отримати фото | GET /inventory/{id}/photo | path: `id` | 200 image/*, `Content-Disposition: inline` | 400, 404 |
| Замінити фото | PUT /inventory/{id}/photo | multipart/form-data: `photo` (файл, обов.) | 200, Item | 400, 404, 413 |
| Пошук за id | GET /search | query: `id` (обов.), `includePhoto` (є — додати `photo_url`) | 200, Item (JSON) або HTML | 400, 404, 405 |

Item: `{ "id": 1, "inventory_name": "...", "description": "...", "photo_url": "http://.../inventory/1/photo" | null, "created_at": "...", "updated_at": "..." }`
(у пошуку без прапорця поля `photo_url` немає).

Помилка (однакова для всіх операцій): `{ "error": { "code": "NOT_FOUND", "message": "Річ не знайдено" } }`.
Для існуючого шляху з непідтримуваним методом — 405 і заголовок `Allow` з дозволеними методами;
неіснуючий шлях — 404.

| Код | Коли |
|---|---|
| 400 | INVALID_ID, NAME_REQUIRED, NAME_TOO_LONG, DESCRIPTION_TOO_LONG, NOTHING_TO_UPDATE, INVALID_JSON, PHOTO_REQUIRED, NOT_AN_IMAGE, INVALID_UPLOAD |
| 404 | NOT_FOUND (речі немає), PHOTO_NOT_FOUND (фото ще не завантажене) |
| 405 | METHOD_NOT_ALLOWED + заголовок Allow |
| 413 | FILE_TOO_LARGE (фото > 5 МБ) |
| 415 | UNSUPPORTED_MEDIA_TYPE (PATCH не в application/json) |
