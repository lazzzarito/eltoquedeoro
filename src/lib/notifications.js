import { q } from './db/index.js';
import { nowIso, minutesBetween } from './time.js';
import { queuePriceMail } from './mail.js';
import { queuePushToUser } from './push.js';

const INSTANT_ANTISPAM_MINUTES = 10;

export async function getNotificationPrefs(userId) {
  return (
    (await q.get('SELECT * FROM notification_prefs WHERE user_id = ?', [userId])) || {
      user_id: userId,
      email_mode: 'off',
      push_mode: 'off',
      last_notified_at: null,
    }
  );
}

export async function setNotificationPrefs(userId, { emailMode, pushMode }) {
  const allowed = ['off', 'instant', 'daily'];
  const email = allowed.includes(emailMode) ? emailMode : 'off';
  const push = allowed.includes(pushMode) ? pushMode : 'off';
  const now = nowIso();
  const updated = await q.run(
    `UPDATE notification_prefs
        SET email_mode = ?, push_mode = ?, updated_at = ?
      WHERE user_id = ?`,
    [email, push, now, userId],
  );
  if (!updated.changes) {
    try {
      await q.run(
        `INSERT INTO notification_prefs (user_id, email_mode, push_mode, updated_at)
         VALUES (?, ?, ?, ?)`,
        [userId, email, push, now],
      );
    } catch (error) {
      if (!/UNIQUE|Duplicate entry/i.test(String(error?.message || ''))) throw error;
      await q.run(
        `UPDATE notification_prefs
            SET email_mode = ?, push_mode = ?, updated_at = ?
          WHERE user_id = ?`,
        [email, push, now, userId],
      );
    }
  }
  return getNotificationPrefs(userId);
}

/**
 * Avisa de un precio recién publicado a quienes eligieron "instant".
 * Respeta una ventana anti-spam de 10 minutos por usuario.
 */
export async function notifyNewPrice(priceRow) {
  const users = await q.all(
    `SELECT u.id, u.email, np.email_mode, np.push_mode, np.last_notified_at
       FROM notification_prefs np
       JOIN users u ON u.id = np.user_id
      WHERE u.status = 'active'
        AND (np.email_mode = 'instant' OR np.push_mode = 'instant')`,
  );

  const now = nowIso();
  let queued = 0;

  for (const user of users) {
    let userQueued = 0;
    if (user.last_notified_at && minutesBetween(user.last_notified_at, now) < INSTANT_ANTISPAM_MINUTES) {
      continue;
    }
    if (user.email_mode === 'instant') {
      await queuePriceMail({
        to: user.email,
        price: priceRow.prices?.['24'],
        effectiveAt: priceRow.effective_at,
        lang: 'es',
      });
      userQueued += 1;
    }
    if (user.push_mode === 'instant') {
      await queuePushToUser(user.id, {
        title: 'Nuevo precio del oro',
        body: `${Number(priceRow.prices?.['24']).toFixed(2)} USD/g · 24K`,
        url: '/',
      });
      userQueued += 1;
    }
    if (userQueued > 0) {
      await q.run('UPDATE notification_prefs SET last_notified_at = ? WHERE user_id = ?', [
        now,
        user.id,
      ]);
      queued += userQueued;
    }
  }
  return queued;
}

/** Resumen diario para quienes eligieron "daily". Se llama desde el cron. */
export async function sendDailyDigest(priceRow) {
  if (!priceRow) return 0;
  const users = await q.all(
    `SELECT u.id, u.email, np.email_mode, np.push_mode, np.last_notified_at
       FROM notification_prefs np
       JOIN users u ON u.id = np.user_id
      WHERE u.status = 'active'
        AND (np.email_mode = 'daily' OR np.push_mode = 'daily')`,
  );
  const now = nowIso();
  let sent = 0;
  for (const user of users) {
    if (user.last_notified_at && minutesBetween(user.last_notified_at, now) < 20 * 60) continue;
    if (user.email_mode === 'daily') {
      await queuePriceMail({
        to: user.email,
        price: priceRow.prices?.['24'],
        effectiveAt: priceRow.effective_at,
        lang: 'es',
      });
      sent += 1;
    }
    if (user.push_mode === 'daily') {
      await queuePushToUser(user.id, {
        title: 'Resumen: precio del oro',
        body: `${Number(priceRow.prices?.['24']).toFixed(2)} USD/g · 24K`,
        url: '/',
      });
      sent += 1;
    }
    await q.run('UPDATE notification_prefs SET last_notified_at = ? WHERE user_id = ?', [
      now,
      user.id,
    ]);
  }
  return sent;
}
