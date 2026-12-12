import { q } from './db/index.js';
import { nowIso, havanaWallClockToMs } from './time.js';

const LANGS = new Set(['es', 'en']);
const STATUSES = new Set(['published', 'draft']);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(value) {
  const url = String(value || '').trim();
  if (/^(https?:\/\/|\/|#|mailto:)/i.test(url)) return url;
  return '#';
}

function inline(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (_match, alt, src) =>
      `<img src="${safeUrl(src.replace(/&amp;/g, '&'))}" alt="${alt}" loading="lazy" decoding="async" />`,
  );
  html = html.replace(
    /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (_match, label, href) =>
      `<a href="${safeUrl(href.replace(/&amp;/g, '&'))}" rel="noopener">${label}</a>`,
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  html = html.replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
  return html;
}

/**
 * Renderizador Markdown deliberadamente pequeño: cubre lo que usan las notas
 * del sitio (títulos, párrafos, listas, citas, enlaces, imágenes y énfasis)
 * sin añadir dependencias ni permitir HTML del usuario.
 */
export function renderMarkdown(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let paragraph = [];
  let list = null;

  function flushParagraph() {
    if (!paragraph.length) return;
    out.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  }

  function closeList() {
    if (!list) return;
    out.push(`</${list}>`);
    list = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = Math.min(6, Math.max(2, heading[1].length + 1));
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      closeList();
      out.push('<hr />');
      continue;
    }

    if (trimmed.startsWith('> ')) {
      flushParagraph();
      closeList();
      out.push(`<blockquote><p>${inline(trimmed.slice(2))}</p></blockquote>`);
      continue;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      if (list !== 'ul') {
        closeList();
        out.push('<ul>');
        list = 'ul';
      }
      out.push(`<li>${inline(bullet[1])}</li>`);
      continue;
    }

    const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (ordered) {
      flushParagraph();
      if (list !== 'ol') {
        closeList();
        out.push('<ol>');
        list = 'ol';
      }
      out.push(`<li>${inline(ordered[1])}</li>`);
      continue;
    }

    closeList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  closeList();
  return out.join('\n');
}

export function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function readingTime(body) {
  const words = String(body || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function parseJson(value, fallback) {
  try {
    const parsed = JSON.parse(value || '');
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function mapRow(row) {
  if (!row) return null;
  const images = parseJson(row.images_json, []).filter(Boolean);
  const tags = parseJson(row.tags_json, []).filter(Boolean);
  return {
    id: `db-${row.id}`,
    dbId: Number(row.id),
    source: 'db',
    slug: row.slug,
    body: row.body,
    html: row.html,
    readingTime: readingTime(row.body),
    images,
    data: {
      title: row.title,
      description: row.description,
      date: new Date(row.published_at),
      updated: new Date(row.updated_at),
      lang: row.lang,
      author: row.author,
      image: images[0] || null,
      gallery: images.slice(1),
      tags,
      draft: row.status !== 'published',
    },
  };
}

function cleanList(value, limit = 10) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || '').trim())
    .filter((item) => item && (item.startsWith('/') || /^https?:\/\//i.test(item)))
    .slice(0, limit);
}

export async function listDbPosts({ lang = 'es', limit = 200, includeDrafts = false } = {}) {
  const clauses = ['lang = ?'];
  const params = [lang];
  if (!includeDrafts) {
    clauses.push("status = 'published'");
    clauses.push('published_at <= ?');
    params.push(nowIso());
  }
  params.push(Math.min(500, Math.max(1, Number(limit) || 200)));
  const rows = await q.all(
    `SELECT * FROM posts WHERE ${clauses.join(' AND ')}
      ORDER BY published_at DESC LIMIT ?`,
    params,
  );
  return rows.map(mapRow);
}

export async function getDbPost(lang, slug) {
  const row = await q.get(
    "SELECT * FROM posts WHERE lang = ? AND slug = ? AND status = 'published' AND published_at <= ?",
    [lang, slug, nowIso()],
  );
  return mapRow(row);
}

export async function getDbPostById(id) {
  const row = await q.get('SELECT * FROM posts WHERE id = ?', [Number(id)]);
  return mapRow(row);
}

export async function adminListPosts(limit = 100) {
  const rows = await q.all(
    'SELECT * FROM posts ORDER BY published_at DESC LIMIT ?',
    [Math.min(300, Math.max(1, Number(limit) || 100))],
  );
  return rows.map((row) => ({
    ...mapRow(row),
    status: row.status,
    created_at: row.created_at,
  }));
}

export function validatePostInput(input = {}) {
  const lang = LANGS.has(input.lang) ? input.lang : null;
  const title = String(input.title || '').trim().slice(0, 200);
  const description = String(input.description || '').trim().slice(0, 500);
  const body = String(input.body || '').trim();
  const status = STATUSES.has(input.status) ? input.status : 'published';
  const author = String(input.author || 'El Toque de Oro').trim().slice(0, 80);
  const slug = slugify(input.slug || title);
  const images = cleanList(input.images, 12);
  const tags = Array.isArray(input.tags)
    ? input.tags.map((tag) => String(tag || '').trim().slice(0, 40)).filter(Boolean).slice(0, 10)
    : [];
  let publishedAt = input.publishedAt ? new Date(input.publishedAt) : new Date();
  const wall = String(input.publishedAt || '').trim();
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(wall)) {
    // El editor envía hora de pared de La Habana, no la zona del navegador.
    const ms = havanaWallClockToMs(wall);
    if (Number.isFinite(ms)) publishedAt = new Date(ms);
  }
  if (!Number.isFinite(publishedAt.getTime())) publishedAt = new Date();

  const fields = [];
  if (!lang) fields.push('lang');
  if (title.length < 4) fields.push('title');
  if (description.length < 10) fields.push('description');
  if (body.length < 40) fields.push('body');
  if (!slug) fields.push('slug');

  return {
    ok: fields.length === 0,
    fields,
    value: {
      lang,
      title,
      description,
      body,
      status,
      author,
      slug,
      images,
      tags,
      publishedAt: publishedAt.toISOString(),
    },
  };
}

export async function createPost(input, actorId = null) {
  const validation = validatePostInput(input);
  if (!validation.ok) return { ok: false, status: 400, error: 'invalid_post', fields: validation.fields };
  const v = validation.value;
  const existing = await q.get('SELECT id FROM posts WHERE slug = ?', [v.slug]);
  if (existing) return { ok: false, status: 409, error: 'slug_taken' };

  const now = nowIso();
  const html = renderMarkdown(v.body);
  const { lastInsertRowid } = await q.run(
    `INSERT INTO posts
       (slug, lang, title, description, body, html, images_json, tags_json, author,
        status, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      v.slug,
      v.lang,
      v.title,
      v.description,
      v.body,
      html,
      JSON.stringify(v.images),
      JSON.stringify(v.tags),
      v.author,
      v.status,
      v.publishedAt,
      now,
      now,
    ],
  );
  if (actorId) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, 'post.create', 'post', ?, ?)`,
      [actorId, String(lastInsertRowid), now],
    );
  }
  return { ok: true, status: 201, post: await getDbPostById(lastInsertRowid) };
}

export async function updatePost(id, input = {}, actorId = null) {
  const current = await q.get('SELECT * FROM posts WHERE id = ?', [Number(id)]);
  if (!current) return { ok: false, status: 404, error: 'not_found' };

  const merged = {
    lang: input.lang ?? current.lang,
    title: input.title ?? current.title,
    description: input.description ?? current.description,
    body: input.body ?? current.body,
    status: input.status ?? current.status,
    author: input.author ?? current.author,
    slug: input.slug ?? current.slug,
    publishedAt: input.publishedAt ?? current.published_at,
    images: input.images ?? parseJson(current.images_json, []),
    tags: input.tags ?? parseJson(current.tags_json, []),
  };
  const validation = validatePostInput(merged);
  if (!validation.ok) return { ok: false, status: 400, error: 'invalid_post', fields: validation.fields };
  const v = validation.value;
  const duplicate = await q.get('SELECT id FROM posts WHERE slug = ? AND id <> ?', [v.slug, Number(id)]);
  if (duplicate) return { ok: false, status: 409, error: 'slug_taken' };

  const now = nowIso();
  const html = renderMarkdown(v.body);
  await q.run(
    `UPDATE posts SET slug = ?, lang = ?, title = ?, description = ?, body = ?, html = ?,
            images_json = ?, tags_json = ?, author = ?, status = ?, published_at = ?, updated_at = ?
      WHERE id = ?`,
    [
      v.slug,
      v.lang,
      v.title,
      v.description,
      v.body,
      html,
      JSON.stringify(v.images),
      JSON.stringify(v.tags),
      v.author,
      v.status,
      v.publishedAt,
      now,
      Number(id),
    ],
  );
  if (actorId) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, 'post.update', 'post', ?, ?)`,
      [actorId, String(id), now],
    );
  }
  return { ok: true, status: 200, post: await getDbPostById(id) };
}

export async function deletePost(id, actorId = null) {
  const current = await q.get('SELECT id FROM posts WHERE id = ?', [Number(id)]);
  if (!current) return { ok: false, status: 404, error: 'not_found' };
  await q.run('DELETE FROM posts WHERE id = ?', [Number(id)]);
  if (actorId) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, 'post.delete', 'post', ?, ?)`,
      [actorId, String(id), nowIso()],
    );
  }
  return { ok: true };
}

export async function countDbPosts(lang = null) {
  const row = lang
    ? await q.get("SELECT COUNT(*) AS n FROM posts WHERE lang = ? AND status = 'published'", [lang])
    : await q.get("SELECT COUNT(*) AS n FROM posts WHERE status = 'published'");
  return Number(row?.n || 0);
}
