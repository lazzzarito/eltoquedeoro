import { config } from '../lib/config.js';

export const prerender = false;

const SITEMAPS = ['/sitemap-pages.xml', '/sitemap-blog.xml'];

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${SITEMAPS.map(
    (path) => `<sitemap><loc>${config.siteUrl}${path}</loc></sitemap>`,
  ).join('')}</sitemapindex>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
