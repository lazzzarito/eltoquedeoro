import { q } from './db/index.js';
import { nowIso } from './time.js';

/**
 * Límite de ventana fija respaldado en base de datos. Devuelve si la acción se
 * permite y cuántos segundos faltan para reintentar.
 */
export async function rateLimit(key, max, windowSeconds) {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const nowText = nowIso();
  const row = await q.get('SELECT window_start, count FROM rate_limits WHERE `key` = ?', [key]);

  if (!row || now - new Date(row.window_start).getTime() >= windowMs) {
    const updated = await q.run(
      'UPDATE rate_limits SET window_start = ?, count = 1 WHERE `key` = ?',
      [nowText, key],
    );
    if (!updated.changes) {
      try {
        await q.run('INSERT INTO rate_limits (`key`, window_start, count) VALUES (?, ?, 1)', [
          key,
          nowText,
        ]);
      } catch (error) {
        if (!/UNIQUE|Duplicate entry/i.test(String(error?.message || ''))) throw error;
        await q.run('UPDATE rate_limits SET window_start = ?, count = 1 WHERE `key` = ?', [
          nowText,
          key,
        ]);
      }
    }
    return { allowed: true, remaining: max - 1, retryAfter: 0 };
  }

  if (row.count >= max) {
    const retryAfter = Math.ceil((new Date(row.window_start).getTime() + windowMs - now) / 1000);
    return { allowed: false, remaining: 0, retryAfter };
  }

  await q.run('UPDATE rate_limits SET count = count + 1 WHERE `key` = ?', [key]);
  return { allowed: true, remaining: max - row.count - 1, retryAfter: 0 };
}

export async function clearRateLimit(key) {
  await q.run('DELETE FROM rate_limits WHERE `key` = ?', [key]);
}
