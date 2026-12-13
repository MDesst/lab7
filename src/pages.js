// Прості HTML-сторінки результату для форм (браузер без JavaScript)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const layout = (title, body) => `<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title></head>
<body><h2>${esc(title)}</h2>${body}
<p><a href="/RegisterForm.html">Реєстрація</a> | <a href="/SearchForm.html">Пошук</a> | <a href="/inventory">Усі речі (JSON)</a></p>
</body></html>`;

export function itemPage(title, item) {
  const photo = item.photo_url === undefined ? ''
    : item.photo_url ? `<p>Фото: <a href="${esc(item.photo_url)}">${esc(item.photo_url)}</a></p><img src="${esc(item.photo_url)}" alt="фото" width="240">`
      : '<p>Фото: немає</p>';
  return layout(title, `<p>ID: ${item.id}</p><p>Назва: ${esc(item.inventory_name)}</p>
<p>Опис: ${esc(item.description) || '—'}</p>${photo}`);
}

export const errorPage = (status, error) => layout(`Помилка ${status}`, `<p>${esc(error.message)} (${esc(error.code)})</p>`);
