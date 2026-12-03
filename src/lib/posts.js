import { getCollection } from 'astro:content';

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
    slug,
    readingTime: readingTime(entry.body),
  };
}

export async function getPosts(lang = 'es') {
  const entries = await getCollection('blog', ({ data }) => !data.draft && data.lang === lang);
  return entries
    .map(toPost)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPost(lang, slug) {
  const posts = await getPosts(lang);
  return posts.find((post) => post.slug === slug) || null;
}
