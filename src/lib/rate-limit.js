import { q } from './db/index.js';
import { nowIso } from './time.js';

/**
 * Límite de ventana fija respaldado en base de datos. El incremento se hace con
 * un único UPDATE condicional para que dos peticiones simultáneas no puedan
 * superar el máximo. Devuelve si la acción se permite y los segundos de espera.
 */
export async function rateLimit(key, max, windowSeconds) {
  const now = Date.now();
  const nowText = nowIso();
  const cutoff = new Date(now - windowSeconds * 1000).toISOString();

  // Aseguramos la fila sin pisar una ventana existente.
  try {
    await q.run('INSERT INTO rate_limits (`key`, window_start, count) VALUES (?, ?, 0)', [
      key,
      nowText,
    ]);
  } catch (error) {
    if (!/UNIQUE|Duplicate entry/i.test(String(error?.message || ''))) throw error;
  }

  // Si la ventana caducó, se reinicia antes de contar.
  await q.run(
    'UPDATE rate_limits SET window_start = ?, count = 0 WHERE `key` = ? AND window_start <= ?',
    [nowText, key, cutoff],
  );

  // Incremento atómico: solo suma si aún queda cupo.
  const updated = await q.run(
    'UPDATE rate_limits SET count = count + 1 WHERE `key` = ? AND count < ?',
    [key, max],
  );
  if (!updated.changes) {
    const row = await q.get('SELECT window_start FROM rate_limits WHERE `key` = ?', [key]);
    const start = row ? new Date(row.window_start).getTime() : now;
    const retryAfter = Math.max(1, Math.ceil((start + windowSeconds * 1000 - now) / 1000));
    return { allowed: false, remaining: 0, retryAfter };
  }

  const row = await q.get('SELECT count FROM rate_limits WHERE `key` = ?', [key]);
  const count = Number(row?.count || 1);
  return { allowed: true, remaining: Math.max(0, max - count), retryAfter: 0 };
}

export async function clearRateLimit(key) {
  await q.run('DELETE FROM rate_limits WHERE `key` = ?', [key]);
}
