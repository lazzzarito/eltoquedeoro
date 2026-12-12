import { q } from './db/index.js';
import { KARATS } from './constants.js';
import {
  havanaWallClock,
  havanaWallClockToMs,
  nowIso,
  isPast,
} from './time.js';
import { notifyNewPrice } from './notifications.js';

const WALL_RE = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/;

export function normalizeEffectiveAt(value) {
  if (!value) return havanaWallClock(new Date());
  const text = String(value).trim();
  if (WALL_RE.test(text)) {
    return text.replace('T', ' ').length === 16 ? `${text.replace('T', ' ')}:00` : text.replace('T', ' ');
  }
  const date = new Date(text);
  if (!Number.isFinite(date.getTime())) throw new Error('Fecha inválida');
  return havanaWallClock(date);
}

/** Convierte un valor a número positivo con dos decimales. */
export function normalizePositive(value, label = 'Valor') {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${label} inválido`);
  return Math.round(n * 100) / 100;
}

/**
 * Normaliza la tabla de precios en USD por gramo.
 * `rate` es el cambio USD→CUP (compatibilidad con la API histórica) y
 * `prices` contiene el USD/g de cada quilate. El 24K manda como base.
 */
export function normalizePrices(raw = {}, fallback24 = null) {
  const source = raw || {};
  const base = normalizePositive(
    source['24'] ?? source[24] ?? fallback24,
    'Precio 24K',
  );
  const out = {};
  for (const karat of KARATS) {
    const provided = Number(source[karat] ?? source[String(karat)]);
    const value = Number.isFinite(provided) && provided > 0 ? provided : base * (karat / 24);
    out[String(karat)] = Math.round(value * 100) / 100;
  }
  out['24'] = base;
  return out;
}

/** @returns {any} */
function parseRow(row) {
  if (!row) return null;
  let prices = {};
  try {
    prices = JSON.parse(row.prices_json || '{}');
  } catch {
    prices = {};
  }
  return {
    id: row.id,
    effective_at: row.effective_at,
    rate: Number(row.rate),
    prices,
    note: row.note || '',
    status: row.status,
    scheduled_for: row.scheduled_for,
    published_at: row.published_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function createPrice({
  effectiveAt,
  rate,
  prices,
  note = '',
  publishNow = false,
  scheduledFor = null,
  createdBy = null,
}) {
  const now = nowIso();
  const normalizedRate = normalizePositive(rate, 'Cambio USD a CUP');
  const normalizedPrices = normalizePrices(prices || {}, null);
  const normalizedEffective = normalizeEffectiveAt(effectiveAt);
  let status = 'draft';
  let publishedAt = null;
  let schedule = null;

  if (publishNow) {
    status = 'published';
    publishedAt = now;
  } else if (scheduledFor) {
    // La programación se interpreta como hora de pared de La Habana cuando llega
    // sin zona horaria, para que no dependa de la zona del navegador del admin.
    const raw = String(scheduledFor).trim();
    const ms = WALL_RE.test(raw) ? havanaWallClockToMs(raw) : new Date(raw).getTime();
    if (!Number.isFinite(ms)) throw new Error('Fecha de programación inválida');
    status = 'scheduled';
    schedule = new Date(ms).toISOString();
  }

  const { lastInsertRowid } = await q.run(
    `INSERT INTO prices
       (effective_at, rate, prices_json, note, status, scheduled_for, published_at, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      normalizedEffective,
      normalizedRate,
      JSON.stringify(normalizedPrices),
      String(note || '').slice(0, 500),
      status,
      schedule,
      publishedAt,
      createdBy,
      now,
      now,
    ],
  );

  const row = parseRow(await q.get('SELECT * FROM prices WHERE id = ?', [lastInsertRowid]));
  if (status === 'published') await notifyNewPrice(row);
  return row;
}

export async function updatePrice(id, changes = {}) {
  const current = await q.get('SELECT * FROM prices WHERE id = ?', [id]);
  if (!current) throw new Error('Precio no encontrado');
  const currentPrices = JSON.parse(current.prices_json || '{}');
  const rate = normalizePositive(changes.rate ?? current.rate, 'Cambio USD a CUP');
  const prices = normalizePrices(changes.prices ?? currentPrices, currentPrices['24'] ?? null);
  const status = ['draft', 'scheduled', 'published', 'archived'].includes(changes.status)
    ? changes.status
    : current.status;
  const effectiveAt = changes.effectiveAt
    ? normalizeEffectiveAt(changes.effectiveAt)
    : current.effective_at;
  const publishedAt =
    status === 'published' ? current.published_at || nowIso() : current.published_at;
  const scheduledFor =
    changes.scheduledFor !== undefined
      ? changes.scheduledFor
        ? new Date(changes.scheduledFor).toISOString()
        : null
      : current.scheduled_for;

  await q.run(
    `UPDATE prices
        SET effective_at = ?, rate = ?, prices_json = ?, note = ?, status = ?,
            scheduled_for = ?, published_at = ?, updated_at = ?
      WHERE id = ?`,
    [
      effectiveAt,
      rate,
      JSON.stringify(prices),
      String(changes.note ?? current.note ?? '').slice(0, 500),
      status,
      scheduledFor,
      publishedAt,
      nowIso(),
      id,
    ],
  );
  return parseRow(await q.get('SELECT * FROM prices WHERE id = ?', [id]));
}

export async function deletePrice(id) {
  await q.run('DELETE FROM prices WHERE id = ?', [id]);
}

export async function publishPrice(id) {
  const row = await q.get('SELECT * FROM prices WHERE id = ?', [id]);
  if (!row) throw new Error('Precio no encontrado');
  await q.run(
    `UPDATE prices SET status = 'published', published_at = ?, updated_at = ? WHERE id = ?`,
    [nowIso(), nowIso(), id],
  );
  const updated = parseRow(await q.get('SELECT * FROM prices WHERE id = ?', [id]));
  await notifyNewPrice(updated);
  return updated;
}

export async function listPrices({ status = null, limit = 100 } = {}) {
  const rows = status
    ? await q.all('SELECT * FROM prices WHERE status = ? ORDER BY effective_at DESC LIMIT ?', [
        status,
        limit,
      ])
    : await q.all('SELECT * FROM prices ORDER BY effective_at DESC LIMIT ?', [limit]);
  return rows.map(parseRow);
}

export async function getLatestPublished() {
  return parseRow(
    await q.get(
      `SELECT * FROM prices WHERE status = 'published'
        ORDER BY effective_at DESC, id DESC LIMIT 1`,
    ),
  );
}

export async function getPublishedHistory({ limit = 3000 } = {}) {
  const rows = await q.all(
    `SELECT * FROM prices WHERE status = 'published'
      ORDER BY effective_at ASC, id ASC LIMIT ?`,
    [limit],
  );
  return rows.map(parseRow);
}

/** Publica los precios programados cuya hora ya pasó. */
export async function publishDuePrices() {
  const now = nowIso();
  const due = await q.all(
    `SELECT * FROM prices WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= ?`,
    [now],
  );
  for (const row of due) {
    await q.run(`UPDATE prices SET status = 'published', published_at = ?, updated_at = ? WHERE id = ?`, [
      now,
      now,
      row.id,
    ]);
    const updated = parseRow(await q.get('SELECT * FROM prices WHERE id = ?', [row.id]));
    await notifyNewPrice(updated);
  }
  return due.length;
}

export async function buildHistoryPayload() {
  const items = await getPublishedHistory();
  const latest = items[items.length - 1] || null;
  return {
    items,
    info: {
      updated_at: latest?.effective_at || null,
      server_time: havanaWallClock(new Date()),
      total: items.length,
      timezone: 'America/Havana',
    },
  };
}

export function pctChange(from, to) {
  if (!Number.isFinite(from) || from === 0 || !Number.isFinite(to)) return null;
  return ((to - from) / from) * 100;
}

/** Variación contra el precio más cercano a 24 h antes del último. */
export function change24h(items) {
  if (!Array.isArray(items) || items.length < 2) return null;
  const last = items[items.length - 1];
  const lastMs = havanaWallClockToMs(last.effective_at);
  if (!lastMs) return null;
  let reference = null;
  for (let i = items.length - 2; i >= 0; i -= 1) {
    const ms = havanaWallClockToMs(items[i].effective_at);
    if (ms && lastMs - ms >= 24 * 3600 * 1000) {
      reference = items[i];
      break;
    }
  }
  if (!reference) reference = items[items.length - 2];
  return pctChange(Number(reference.prices?.['24']), Number(last.prices?.['24']));
}

/** Variación 24 h por quilate para la tabla de precios.
 * @param {any[]} items
 * @returns {Record<string, number | null>}
 */
export function changes24hByKarat(items) {
  /** @type {Record<string, number | null>} */
  const out = {};
  if (!Array.isArray(items) || items.length < 2) return out;
  const last = items[items.length - 1];
  const lastMs = havanaWallClockToMs(last.effective_at);
  if (!lastMs) return out;
  let reference = null;
  for (let i = items.length - 2; i >= 0; i -= 1) {
    const ms = havanaWallClockToMs(items[i].effective_at);
    if (ms && lastMs - ms >= 24 * 3600 * 1000) {
      reference = items[i];
      break;
    }
  }
  if (!reference) reference = items[items.length - 2];
  for (const karat of KARATS) {
    const key = String(karat);
    out[key] = pctChange(Number(reference.prices?.[key]), Number(last.prices?.[key]));
  }
  return out;
}

export async function getPublishedCount() {
  return Number(
    (await q.get(`SELECT COUNT(*) AS n FROM prices WHERE status = 'published'`))?.n || 0,
  );
}

export async function getScheduledDueCount() {
  return Number(
    (
      await q.get(
        `SELECT COUNT(*) AS n FROM prices WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= ?`,
        [nowIso()],
      )
    )?.n || 0,
  );
}

export function effectiveMs(price) {
  return havanaWallClockToMs(price?.effective_at);
}

export function isFuture(price) {
  const ms = effectiveMs(price);
  return ms != null && ms > Date.now();
}

export { isPast };
