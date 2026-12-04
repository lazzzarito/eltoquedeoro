import { config } from '../lib/config.js';

export const prerender = false;

const PAGES = [
  { es: '/', en: '/en', changefreq: 'hourly', priority: '1.0' },
  { es: '/mercado', en: '/en/mercado', changefreq: 'hourly', priority: '0.8' },
  { es: '/blog', en: '/en/blog', changefreq: 'daily', priority: '0.7' },
  { es: '/privacidad', en: '/en/privacidad', changefreq: 'yearly', priority: '0.3' },
  { es: '/terminos', en: '/en/terminos', changefreq: 'yearly', priority: '0.3' },
  { es: '/contacto', en: '/en/contacto', changefreq: 'yearly', priority: '0.4' },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function entry(page) {
  const es = `${config.siteUrl}${page.es}`;
  const en = `${config.siteUrl}${page.en}`;
  return `<url><loc>${escapeXml(es)}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority><xhtml:link rel="alternate" hreflang="es" href="${escapeXml(es)}"/><xhtml:link rel="alternate" hreflang="en" href="${escapeXml(en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(es)}"/></url>`;
}

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${PAGES.map(entry).join('')}</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
