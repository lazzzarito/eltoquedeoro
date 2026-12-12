import { q } from './db/index.js';
import { ACCOUNT_CATEGORIES, PROVINCES } from './constants.js';
import { nowIso } from './time.js';

/**
 * Solo se exponen campos públicos: nunca correo, rol ni datos de sesión.
 * Las condiciones replican `isDirectoryVisible()` para que la base y la UI
 * coincidan aunque la verificación haya vencido.
 */
const SELECT_PUBLIC = `
  SELECT u.id, u.name, u.photo_url, u.whatsapp, u.province, u.account_category,
         u.directory_bio, u.directory_since
    FROM users u`;

function directoryWhere({ category, province } = {}) {
  const where = [
    "u.role <> 'admin'",
    "u.status = 'active'",
    'u.verified = 1',
    "(u.verified_until IS NULL OR u.verified_until = '' OR u.verified_until >= ?)",
    'u.directory_opt_in = 1',
    'u.directory_hidden = 0',
    "u.whatsapp IS NOT NULL AND TRIM(u.whatsapp) <> ''",
    "u.province IS NOT NULL AND TRIM(u.province) <> ''",
    "u.account_category IS NOT NULL AND TRIM(u.account_category) <> ''",
  ];
  const params = [nowIso()];
  if (category && ACCOUNT_CATEGORIES.includes(category)) {
    where.push('u.account_category = ?');
    params.push(category);
  }
  if (province && PROVINCES.includes(province)) {
    where.push('u.province = ?');
    params.push(province);
  }
  return { where, params };
}

export function normalizeDirectoryFilters(input = {}) {
  const category = String(input.category || '').trim();
  const province = String(input.province || '').trim();
  return {
    category: ACCOUNT_CATEGORIES.includes(category) ? category : undefined,
    province: PROVINCES.includes(province) ? province : undefined,
  };
}

export async function countDirectoryEntries(filters = {}) {
  const { where, params } = directoryWhere(filters);
  const row = await q.get(
    `SELECT COUNT(*) AS n FROM users u WHERE ${where.join(' AND ')}`,
    params,
  );
  return Number(row?.n || 0);
}

export async function listDirectoryEntries({
  category,
  province,
  limit = 24,
  offset = 0,
} = {}) {
  const { where, params } = directoryWhere({ category, province });
  params.push(limit, offset);
  const rows = await q.all(
    `${SELECT_PUBLIC}
      WHERE ${where.join(' AND ')}
      ORDER BY COALESCE(u.directory_since, u.created_at) DESC, u.id DESC
      LIMIT ? OFFSET ?`,
    params,
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name || '',
    photo_url: row.photo_url || '',
    whatsapp: row.whatsapp || '',
    province: row.province,
    account_category: row.account_category,
    bio: row.directory_bio || '',
    since: row.directory_since || null,
  }));
}
