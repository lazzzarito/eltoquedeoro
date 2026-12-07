import { q } from './db/index.js';
import { KARATS, LISTING_LIMIT, LISTING_DAYS, PROVINCES } from './constants.js';
import { addDays, isPast, nowIso } from './time.js';

export function normalizeWhatsapp(value) {
  const text = String(value || '').trim();
  const digits = text.replace(/[^\d]/g, '');
  return { text: text.slice(0, 32), digits };
}

export function isValidWhatsapp(value) {
  const { digits } = normalizeWhatsapp(value);
  return digits.length >= 7 && digits.length <= 15;
}

export function whatsappLink(whatsapp, message = '') {
  const { digits } = normalizeWhatsapp(whatsapp);
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mapsListing(row) {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    kind: row.kind,
    kilates: Number(row.kilates),
    grams: Number(row.grams),
    price: Number(row.price),
    currency: row.currency === 'USD' ? 'USD' : 'CUP',
    province: row.province,
    whatsapp: row.whatsapp,
    note: row.note || '',
    status: row.status,
    featured: Boolean(row.featured),
    views: Number(row.views || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
    expires_at: row.expires_at,
    user_name: row.user_name || null,
    user_photo: row.user_photo || null,
    user_verified: Boolean(
      row.user_verified && (!row.user_verified_until || !isPast(row.user_verified_until)),
    ),
    user_category: row.user_category || null,
  };
}

const SELECT_WITH_USER = `
  SELECT l.*, u.name AS user_name, u.photo_url AS user_photo,
         u.verified AS user_verified, u.verified_until AS user_verified_until,
         u.account_category AS user_category
    FROM listings l
    JOIN users u ON u.id = l.user_id`;

export function validateListingInput(input = {}) {
  const errors = [];
  const kind = input.kind === 'compro' ? 'compro' : input.kind === 'vendo' ? 'vendo' : null;
  const kilates = Number(input.kilates);
  const grams = Number(input.grams);
  const price = Number(input.price);
  const rawCurrency = String(input.currency || 'CUP').toUpperCase();
  const currency = rawCurrency === 'CUP' || rawCurrency === 'USD' ? rawCurrency : null;
  const province = String(input.province || '').trim();
  const whatsapp = normalizeWhatsapp(input.whatsapp);
  const note = String(input.note || '').trim().slice(0, 280);

  if (!kind) errors.push('kind');
  if (!KARATS.includes(kilates)) errors.push('kilates');
  if (!Number.isFinite(grams) || grams <= 0 || grams > 100000) errors.push('grams');
  if (!Number.isFinite(price) || price <= 0 || price > 100000000) errors.push('price');
  if (!currency) errors.push('currency');
  if (!PROVINCES.includes(province)) errors.push('province');
  if (!isValidWhatsapp(whatsapp.text)) errors.push('whatsapp');

  return {
    ok: errors.length === 0,
    errors,
    value: { kind, kilates, grams, price, currency, province, whatsapp: whatsapp.text, note },
  };
}

export async function countActiveListings(userId) {
  return Number(
    (
      await q.get(
        `SELECT COUNT(*) AS n FROM listings
          WHERE user_id = ? AND status = 'active' AND expires_at > ?`,
        [userId, nowIso()],
      )
    )?.n || 0,
  );
}

export async function createListing(userId, input) {
  const validation = validateListingInput(input);
  if (!validation.ok) {
    return { ok: false, status: 400, error: 'invalid_listing', fields: validation.errors };
  }
  const active = await countActiveListings(userId);
  if (active >= LISTING_LIMIT) {
    return { ok: false, status: 409, error: 'limit_reached', limit: LISTING_LIMIT };
  }
  const now = nowIso();
  const expires = addDays(now, LISTING_DAYS);
  const v = validation.value;
  const { lastInsertRowid } = await q.run(
    `INSERT INTO listings
       (user_id, kind, kilates, grams, price, currency, province, whatsapp, note, status, created_at, updated_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
    [userId, v.kind, v.kilates, v.grams, v.price, v.currency, v.province, v.whatsapp, v.note, now, now, expires],
  );
  return { ok: true, status: 201, listing: await getListing(lastInsertRowid) };
}

function activeListingFilters({ kind, province, kilates, verifiedOnly = false } = {}) {
  const now = nowIso();
  const where = [`l.status = 'active'`, `l.expires_at > ?`];
  const params = [now];
  if (verifiedOnly) {
    where.push(`u.verified = 1 AND (u.verified_until IS NULL OR u.verified_until > ?)`);
    params.push(now);
  }
  if (kind === 'vendo' || kind === 'compro') {
    where.push('l.kind = ?');
    params.push(kind);
  }
  if (province) {
    where.push('l.province = ?');
    params.push(province);
  }
  if (kilates) {
    where.push('l.kilates = ?');
    params.push(Number(kilates));
  }
  return { where, params };
}

export async function countActiveListingsFor(filters = {}) {
  const { where, params } = activeListingFilters(filters);
  const row = await q.get(
    `SELECT COUNT(*) AS n
       FROM listings l
       JOIN users u ON u.id = l.user_id
      WHERE ${where.join(' AND ')}`,
    params,
  );
  return Number(row?.n || 0);
}

export async function listActiveListings({
  kind,
  province,
  kilates,
  verifiedOnly = false,
  limit = 60,
  offset = 0,
  sort = 'featured',
} = {}) {
  const { where, params } = activeListingFilters({ kind, province, kilates, verifiedOnly });
  params.push(limit, offset);
  const order = sort === 'recent' ? 'l.created_at DESC' : 'l.featured DESC, l.created_at DESC';
  const rows = await q.all(
    `${SELECT_WITH_USER}
      WHERE ${where.join(' AND ')}
      ORDER BY ${order}
      LIMIT ? OFFSET ?`,
    params,
  );
  return rows.map(mapsListing);
}

/**
 * Selección de la portada: hasta `limit` anuncios, con al menos `minVerified`
 * de cuentas verificadas. Si no hay suficientes, completa con el resto.
 */
export async function listForHome({ limit = 15, minVerified = 5 } = {}) {
  const all = await listActiveListings({ limit: Math.max(limit * 4, 60) });
  const verified = all.filter((listing) => listing.user_verified);
  const others = all.filter((listing) => !listing.user_verified);
  const wantedVerified = Math.min(limit, Math.max(minVerified, Math.ceil(limit / 3)));
  const picked = verified.slice(0, wantedVerified);
  const rest = others.slice(0, limit - picked.length);
  return [...picked, ...rest].slice(0, limit);
}

export async function listVerifiedListings(limit = 15) {
  return listActiveListings({ verifiedOnly: true, limit });
}

export async function getListing(id) {
  return mapsListing(await q.get(`${SELECT_WITH_USER} WHERE l.id = ?`, [id]));
}

export async function listUserListings(userId) {
  const rows = await q.all(`${SELECT_WITH_USER} WHERE l.user_id = ? ORDER BY l.created_at DESC`, [
    userId,
  ]);
  return rows.map(mapsListing);
}

export async function updateListing(userId, id, input) {
  const validation = validateListingInput(input);
  if (!validation.ok) {
    return { ok: false, status: 400, error: 'invalid_listing', fields: validation.errors };
  }
  const current = await q.get('SELECT * FROM listings WHERE id = ? AND user_id = ?', [id, userId]);
  if (!current) return { ok: false, status: 404, error: 'not_found' };
  if (current.status === 'deleted' || current.status === 'removed') {
    return { ok: false, status: 409, error: 'not_editable' };
  }
  const v = validation.value;
  await q.run(
    `UPDATE listings
        SET kind = ?, kilates = ?, grams = ?, price = ?, currency = ?, province = ?,
            whatsapp = ?, note = ?, updated_at = ?
      WHERE id = ? AND user_id = ?`,
    [
      v.kind,
      v.kilates,
      v.grams,
      v.price,
      v.currency,
      v.province,
      v.whatsapp,
      v.note,
      nowIso(),
      id,
      userId,
    ],
  );
  return { ok: true, status: 200, listing: await getListing(id) };
}

export async function setListingStatus(userId, id, status) {
  const allowed = ['active', 'paused', 'sold', 'deleted'];
  if (!allowed.includes(status)) return { ok: false, status: 400, error: 'invalid_status' };
  const listing = await q.get('SELECT * FROM listings WHERE id = ? AND user_id = ?', [id, userId]);
  if (!listing) return { ok: false, status: 404, error: 'not_found' };
  if ((listing.status === 'deleted' || listing.status === 'removed') && status !== listing.status) {
    return { ok: false, status: 409, error: 'not_editable' };
  }
  if (status === 'active' && listing.status !== 'active') {
    if (listing.expires_at <= nowIso()) {
      return { ok: false, status: 410, error: 'expired' };
    }
    if ((await countActiveListings(userId)) >= LISTING_LIMIT) {
      return { ok: false, status: 409, error: 'limit_reached' };
    }
  }
  await q.run('UPDATE listings SET status = ?, updated_at = ? WHERE id = ?', [
    status,
    nowIso(),
    id,
  ]);
  return { ok: true, status: 200, listing: await getListing(id) };
}

export async function reportListing(reporterUserId, listingId, reason, note = '') {
  const listing = await q.get('SELECT id, user_id FROM listings WHERE id = ?', [listingId]);
  if (!listing) return { ok: false, status: 404, error: 'not_found' };
  if (listing.user_id === reporterUserId) return { ok: false, status: 400, error: 'own_listing' };
  const existing = await q.get(
    `SELECT id FROM reports WHERE listing_id = ? AND reporter_user_id = ? AND status = 'open' LIMIT 1`,
    [listingId, reporterUserId],
  );
  if (existing) return { ok: true, status: 200 };
  const allowed = ['spam', 'wrong', 'other'];
  const safeReason = allowed.includes(reason) ? reason : 'other';
  await q.run(
    `INSERT INTO reports (listing_id, reporter_user_id, reason, note, status, created_at)
     VALUES (?, ?, ?, ?, 'open', ?)`,
    [listingId, reporterUserId, safeReason, String(note || '').slice(0, 500), nowIso()],
  );
  return { ok: true, status: 201 };
}

export async function expireListings() {
  const result = await q.run(
    `UPDATE listings SET status = 'expired', updated_at = ?
      WHERE status = 'active' AND expires_at <= ?`,
    [nowIso(), nowIso()],
  );
  return result.changes;
}

/* ----------------------------- admin ----------------------------- */

export async function adminListListings({ status, limit = 100 } = {}) {
  const rows = status
    ? await q.all(`${SELECT_WITH_USER} WHERE l.status = ? ORDER BY l.created_at DESC LIMIT ?`, [
        status,
        limit,
      ])
    : await q.all(`${SELECT_WITH_USER} ORDER BY l.created_at DESC LIMIT ?`, [limit]);
  return rows.map(mapsListing);
}

export async function adminSetListing(id, { status, featured }) {
  const current = await q.get('SELECT * FROM listings WHERE id = ?', [id]);
  if (!current) return { ok: false, status: 404, error: 'not_found' };
  const nextStatus = status ?? current.status;
  const nextFeatured = featured == null ? Number(current.featured) : featured ? 1 : 0;
  await q.run('UPDATE listings SET status = ?, featured = ?, updated_at = ? WHERE id = ?', [
    nextStatus,
    nextFeatured,
    nowIso(),
    id,
  ]);
  return { ok: true, status: 200, listing: await getListing(id) };
}

export async function listOpenReports(limit = 100) {
  return q.all(
    `SELECT r.*, l.kind, l.kilates, l.grams, l.province, l.status AS listing_status,
            u.email AS reporter_email
       FROM reports r
       JOIN listings l ON l.id = r.listing_id
       LEFT JOIN users u ON u.id = r.reporter_user_id
      WHERE r.status = 'open'
      ORDER BY r.created_at DESC LIMIT ?`,
    [limit],
  );
}

export async function resolveReport(id) {
  await q.run(`UPDATE reports SET status = 'resolved' WHERE id = ?`, [id]);
}
