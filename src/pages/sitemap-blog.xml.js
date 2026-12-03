import { getPosts } from '../lib/posts.js';
import { config } from '../lib/config.js';

export const prerender = false;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function urlEntry(loc, alternates = []) {
  const links = alternates
    .map(
      (item) =>
        `<xhtml:link rel="alternate" hreflang="${item.lang}" href="${escapeXml(item.href)}"/>`,
    )
    .join('');
  return `<url><loc>${escapeXml(loc)}</loc>${links}</url>`;
}

export async function GET() {
  const [esPosts, enPosts] = await Promise.all([getPosts('es'), getPosts('en')]);
  const enByDate = new Map(enPosts.map((post) => [post.data.date.toISOString().slice(0, 10), post]));
  const esByDate = new Map(esPosts.map((post) => [post.data.date.toISOString().slice(0, 10), post]));
  const seen = new Set();
  const urls = [];

  for (const post of esPosts) {
    const date = post.data.date.toISOString().slice(0, 10);
    const en = enByDate.get(date);
    const esUrl = `${config.siteUrl}/blog/${post.slug}`;
    const alternates = [
      { lang: 'es', href: esUrl },
      ...(en ? [{ lang: 'en', href: `${config.siteUrl}/en/blog/${en.slug}` }] : []),
    ];
    urls.push(urlEntry(esUrl, alternates));
    seen.add(esUrl);
  }

  for (const post of enPosts) {
    const date = post.data.date.toISOString().slice(0, 10);
    const es = esByDate.get(date);
    const enUrl = `${config.siteUrl}/en/blog/${post.slug}`;
    if (seen.has(enUrl)) continue;
    const alternates = [
      { lang: 'en', href: enUrl },
      ...(es ? [{ lang: 'es', href: `${config.siteUrl}/blog/${es.slug}` }] : []),
    ];
    urls.push(urlEntry(enUrl, alternates));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
