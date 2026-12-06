import { getCollection } from 'astro:content';
import { getDbPost, listDbPosts } from './blog-db.js';

function readingTime(body = '') {
  const words = String(body).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function toPost(entry) {
  const id = String(entry.id);
  const slug = id.replace(/^en\//, '');
  return {
    ...entry,
    entry,
    source: 'content',
    slug,
    html: null,
    images: Array.isArray(entry.data.gallery) ? [entry.data.image, ...entry.data.gallery].filter(Boolean) : [],
    readingTime: readingTime(entry.body),
  };
}

export async function getPosts(lang = 'es') {
  const [entries, dbPosts] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft && data.lang === lang),
    listDbPosts({ lang }).catch(() => []),
  ]);
  const contentPosts = entries.map(toPost);
  return [...contentPosts, ...dbPosts].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

export async function getPost(lang, slug) {
  const dbPost = await getDbPost(lang, slug).catch(() => null);
  if (dbPost) return dbPost;
  const posts = await getPosts(lang);
  return posts.find((post) => post.slug === slug && post.source === 'content') || null;
}
