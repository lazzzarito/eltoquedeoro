import { localePath, t } from './i18n.js';

/** Respuesta 404 real para artículos inexistentes, sin redirección blanda. */
export function blogNotFound(lang) {
  const title = lang === 'en' ? 'Article not found' : 'Artículo no encontrado';
  const message =
    lang === 'en'
      ? 'This article does not exist or was removed.'
      : 'Este artículo no existe o fue retirado.';
  const back = localePath(lang, '/blog');
  const label = t(lang, 'nav.blog');
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · El Toque de Oro</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#08080a;color:#f1eee6;font-family:system-ui,sans-serif"><main style="text-align:center;padding:32px"><p style="font-size:4rem;margin:0;color:#d4ad45">404</p><h1 style="margin:8px 0 16px">${title}</h1><p style="color:#a6a29a;margin:0 0 24px">${message}</p><a href="${back}" style="color:#d4ad45">${label}</a></main></body></html>`;
  return new Response(html, {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
