import { q, isUniqueError } from './db/index.js';
import { config } from './config.js';
import { addDays, isPast, nowIso, minutesBetween } from './time.js';
import { hmac, randomToken } from './crypto.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function hashSessionToken(token) {
  return hmac(token, config.sessionSecret);
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  const value = normalizeEmail(email);
  return value.length <= 254 && EMAIL_RE.test(value);
}

export async function findUserById(id) {
  return q.get(
    `SELECT id, email, name, whatsapp, photo_url, role, status, created_at, last_login_at
       FROM users WHERE id = ?`,
    [id],
  );
}

export async function findUserByEmail(email) {
  return q.get(
    `SELECT id, email, name, whatsapp, photo_url, role, status, created_at, last_login_at
       FROM users WHERE email = ?`,
    [normalizeEmail(email)],
  );
}

/** Crea o devuelve el usuario. Los correos de ADMIN_EMAILS se promueven solos. */
export async function findOrCreateUser(email, meta = {}) {
  const normalized = normalizeEmail(email);
  const existing = await findUserByEmail(normalized);
  if (existing) {
    // Si el correo se añade después a ADMIN_EMAILS, la cuenta se promueve sola.
    if (config.adminEmails.includes(normalized) && existing.role !== 'admin') {
      await q.run("UPDATE users SET role = 'admin', updated_at = ? WHERE id = ?", [
        nowIso(),
        existing.id,
      ]);
      return findUserById(existing.id);
    }
    return existing;
  }

  const now = nowIso();
  const isAdmin = config.adminEmails.includes(normalized);
  let userId;
  try {
    const { lastInsertRowid } = await q.run(
      `INSERT INTO users (email, role, status, created_at, updated_at)
       VALUES (?, ?, 'active', ?, ?)`,
      [normalized, isAdmin ? 'admin' : 'user', now, now],
    );
    userId = lastInsertRowid;
  } catch (error) {
    // Otra petición simultánea pudo crear el mismo correo.
    if (!isUniqueError(error)) throw error;
    return findUserByEmail(normalized);
  }

  if (meta.ip) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, ip, created_at)
       VALUES (?, 'user.create', 'user', ?, ?, ?)`,
      [userId, String(userId), meta.ip, now],
    );
  }
  return findUserById(userId);
}

export async function touchLogin(userId, ip = null) {
  const now = nowIso();
  await q.run('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?', [now, now, userId]);
  if (ip) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, ip, created_at)
       VALUES (?, 'auth.login', 'user', ?, ?, ?)`,
      [userId, String(userId), ip, now],
    );
  }
}

export async function updateProfile(userId, { name, whatsapp, photoUrl }) {
  const cleanName = String(name || '').trim().slice(0, 80);
  const cleanWhatsapp = String(whatsapp || '').trim().slice(0, 32);
  const cleanPhoto = String(photoUrl || '').trim().slice(0, 500);
  if (cleanPhoto && !/^https?:\/\//i.test(cleanPhoto)) {
    return { ok: false, error: 'invalid_photo' };
  }
  await q.run('UPDATE users SET name = ?, whatsapp = ?, photo_url = ?, updated_at = ? WHERE id = ?', [
    cleanName || null,
    cleanWhatsapp || null,
    cleanPhoto || null,
    nowIso(),
    userId,
  ]);
  return { ok: true, user: await findUserById(userId) };
}

/* ----------------------------- sesiones ----------------------------- */
export async function createSession(userId, meta = {}) {
  const token = randomToken(32);
  const tokenHash = hashSessionToken(token);
  const now = nowIso();
  const expiresAt = addDays(now, config.session.days);
  await q.run(
    `INSERT INTO sessions (user_id, token_hash, created_at, last_seen_at, expires_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, tokenHash, now, now, expiresAt, meta.ip || null, (meta.userAgent || '').slice(0, 300) || null],
  );
  return { token, tokenHash, expiresAt };
}

/**
 * Devuelve { user, session } si el token es válido. Desliza la expiración
 * cuando han pasado más de `slideAfterMinutes` desde la última visita.
 */
export async function readSession(token) {
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const now = nowIso();
  const row = await q.get(
    `SELECT s.id AS session_id, s.last_seen_at, s.expires_at,
            u.id, u.email, u.name, u.whatsapp, u.photo_url, u.role, u.status
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.revoked_at IS NULL`,
    [tokenHash],
  );
  if (!row) return null;
  if (isPast(row.expires_at) || row.status !== 'active') {
    if (isPast(row.expires_at)) await revokeSessionById(row.session_id);
    return null;
  }
  if (minutesBetween(row.last_seen_at, now) >= config.session.slideAfterMinutes) {
    await q.run('UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE id = ?', [
      now,
      addDays(now, config.session.days),
      row.session_id,
    ]);
  }
  return {
    session: { id: row.session_id },
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      whatsapp: row.whatsapp,
      photo_url: row.photo_url,
      role: row.role,
      status: row.status,
    },
  };
}

export async function revokeSessionById(id) {
  await q.run('UPDATE sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL', [
    nowIso(),
    id,
  ]);
}

export async function revokeSessionByToken(token) {
  if (!token) return;
  await q.run('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL', [
    nowIso(),
    hashSessionToken(token),
  ]);
}

export async function revokeAllSessions(userId) {
  await q.run('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL', [
    nowIso(),
    userId,
  ]);
}

/* ----------------------------- cookies ----------------------------- */

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: config.session.days * 86400,
  };
}

export function setSessionCookie(cookies, token) {
  cookies.set(config.session.cookieName, token, sessionCookieOptions());
}

export function clearSessionCookie(cookies) {
  cookies.set(config.session.cookieName, '', {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
}

export async function getSessionUser(cookies) {
  const token = cookies.get(config.session.cookieName)?.value;
  if (!token) return null;
  return readSession(token);
}
