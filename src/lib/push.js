import { sendNotification, setVapidDetails } from 'web-push';
import { q } from './db/index.js';
import { config } from './config.js';
import { nowIso } from './time.js';

let configured = false;

export function pushConfigured() {
  return Boolean(config.vapid.publicKey && config.vapid.privateKey);
}

function ensureConfigured() {
  if (configured) return true;
  if (!pushConfigured()) return false;
  setVapidDetails(config.vapid.subject, config.vapid.publicKey, config.vapid.privateKey);
  configured = true;
  return true;
}

export function publicVapidKey() {
  return config.vapid.publicKey;
}

export async function saveSubscription(userId, subscription, userAgent = '') {
  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    throw new Error('Suscripción push inválida');
  }
  const now = nowIso();
  const values = [
    userId,
    subscription.keys.p256dh,
    subscription.keys.auth,
    (userAgent || '').slice(0, 300) || null,
    now,
    subscription.endpoint,
  ];
  const updated = await q.run(
    `UPDATE push_subscriptions
        SET user_id = ?, p256dh = ?, auth = ?, user_agent = ?, last_seen_at = ?
      WHERE endpoint = ?`,
    values,
  );
  if (updated.changes) return;
  try {
    await q.run(
      `INSERT INTO push_subscriptions
         (user_id, endpoint, p256dh, auth, user_agent, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        subscription.endpoint,
        subscription.keys.p256dh,
        subscription.keys.auth,
        (userAgent || '').slice(0, 300) || null,
        now,
        now,
      ],
    );
  } catch (error) {
    if (!/UNIQUE|Duplicate entry/i.test(String(error?.message || ''))) throw error;
    await q.run(
      `UPDATE push_subscriptions
          SET user_id = ?, p256dh = ?, auth = ?, user_agent = ?, last_seen_at = ?
        WHERE endpoint = ?`,
      values,
    );
  }
}

export async function removeSubscription(userId, endpoint) {
  await q.run('DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?', [
    userId,
    endpoint,
  ]);
}

/** Envía una notificación a todas las suscripciones de un usuario. */
export async function sendPushPayload({ userId, title, body, url = '/' }) {
  if (!ensureConfigured()) {
    throw new Error('Web Push no configurado (VAPID)');
  }
  const subs = await q.all('SELECT * FROM push_subscriptions WHERE user_id = ?', [userId]);
  const payload = JSON.stringify({ title, body, url, ts: Date.now() });
  let sent = 0;
  for (const sub of subs) {
    try {
      await sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        payload,
        { TTL: 3600 },
      );
      sent += 1;
    } catch (error) {
      const status = Number(error?.statusCode || 0);
      if (status === 404 || status === 410) {
        await q.run('DELETE FROM push_subscriptions WHERE id = ?', [sub.id]);
      } else {
        throw error;
      }
    }
  }
  return sent;
}

export async function queuePushToUser(userId, { title, body, url = '/' }) {
  const now = nowIso();
  await q.run(
    `INSERT INTO jobs (kind, payload, run_at, status, created_at, updated_at)
     VALUES ('push', ?, ?, 'pending', ?, ?)`,
    [JSON.stringify({ userId, title, body, url }), now, now, now],
  );
}
