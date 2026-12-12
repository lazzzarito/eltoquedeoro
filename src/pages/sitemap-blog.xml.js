import { getPosts } from '../lib/posts.js';
import { translationSlug } from '../lib/blog-alternates.js';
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
  const esSlugs = new Set(esPosts.map((post) => post.slug));
  const enSlugs = new Set(enPosts.map((post) => post.slug));
  const urls = [];

  for (const post of esPosts) {
    const esUrl = `${config.siteUrl}/blog/${post.slug}`;
    const enSlug = translationSlug('es', post.slug);
    const alternates = [{ lang: 'es', href: esUrl }];
    if (enSlug && enSlugs.has(enSlug)) {
      alternates.push(
        { lang: 'en', href: `${config.siteUrl}/en/blog/${enSlug}` },
        { lang: 'x-default', href: esUrl },
      );
    }
    urls.push(urlEntry(esUrl, alternates));
  }

  for (const post of enPosts) {
    const enUrl = `${config.siteUrl}/en/blog/${post.slug}`;
    const esSlug = translationSlug('en', post.slug);
    const alternates = [{ lang: 'en', href: enUrl }];
    if (esSlug && esSlugs.has(esSlug)) {
      const esUrl = `${config.siteUrl}/blog/${esSlug}`;
      alternates.push(
        { lang: 'es', href: esUrl },
        { lang: 'x-default', href: esUrl },
      );
    }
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
