import { q } from './db/index.js';
import { nowIso } from './time.js';

const CACHE_MS = 30 * 60 * 1000;
const SETTINGS_KEY = 'intl_gold_history';
let memory = { at: 0, value: null };

async function readSamples() {
  try {
    const row = await q.get('SELECT value FROM settings WHERE `key` = ?', [SETTINGS_KEY]);
    return row ? JSON.parse(row.value) : [];
  } catch {
    return [];
  }
}

async function writeSamples(samples) {
  const now = nowIso();
  const value = JSON.stringify(samples.slice(-500));
  try {
    const updated = await q.run('UPDATE settings SET value = ?, updated_at = ? WHERE `key` = ?', [
      value,
      now,
      SETTINGS_KEY,
    ]);
    if (!updated.changes) {
      await q.run('INSERT INTO settings (`key`, value, updated_at) VALUES (?, ?, ?)', [
        SETTINGS_KEY,
        value,
        now,
      ]);
    }
  } catch {
    /* la caché es best-effort */
  }
}

/**
 * Precio internacional del oro (USD por onza troy) con caché en memoria y
 * respaldo en base de datos. No es crítico: si falla, la portada sigue.
 */
export async function getIntlGold() {
  const now = Date.now();
  if (memory.value && now - memory.at < CACHE_MS) return memory.value;

  const samples = await readSamples();
  let price = null;
  let updatedAt = null;

  try {
    const response = await fetch('https://api.gold-api.com/price/XAU', {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      const data = await response.json();
      price = Number(data.price);
      updatedAt = data.updatedAt || nowIso();
      if (Number.isFinite(price) && price > 0) {
        samples.push({ t: now, p: price });
      }
    }
  } catch {
    /* sin conexión: se usa el último dato guardado */
  }

  const latestSample = samples[samples.length - 1] || null;
  if (!Number.isFinite(price) && latestSample) {
    price = latestSample.p;
    updatedAt = new Date(latestSample.t).toISOString();
  }

  let change = null;
  if (samples.length > 1) {
    const target = now - 24 * 3600 * 1000;
    let closest = null;
    for (const sample of samples) {
      if (sample.t <= target && (!closest || sample.t > closest.t)) closest = sample;
    }
    if (closest && closest.p > 0 && Number.isFinite(price)) {
      change = ((price - closest.p) / closest.p) * 100;
    }
  }

  await writeSamples(samples);
  const value = Number.isFinite(price) && price > 0
    ? { price, updatedAt, change, stale: !latestSample || samples[samples.length - 1].t !== now }
    : null;
  memory = { at: now, value };
  return value;
}

export function clearIntlCache() {
  memory = { at: 0, value: null };
}

/** Muestras históricas guardadas del oro internacional (para el gráfico normalizado). */
export async function getIntlSamples() {
  try {
    const row = await q.get('SELECT value FROM settings WHERE `key` = ?', [SETTINGS_KEY]);
    const samples = row ? JSON.parse(row.value) : [];
    return Array.isArray(samples) ? samples.slice(-400) : [];
  } catch {
    return [];
  }
}
