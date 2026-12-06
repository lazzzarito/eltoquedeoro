import { q, isUniqueError } from './db/index.js';
import { config } from './config.js';
import { addDays, isPast, nowIso, minutesBetween } from './time.js';
import { hashPassword, hmac, randomToken, verifyPassword } from './crypto.js';
import { PROVINCES } from './constants.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_RE = /^\+?[0-9][0-9 ()-]{6,30}$/;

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

function cleanName(name) {
  return String(name || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

function cleanWhatsapp(whatsapp) {
  return String(whatsapp || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 32);
}

export function passwordError(password) {
  const value = String(password ?? '');
  if (value.length < config.password.minLength) return 'password_too_short';
  if (value.length > config.password.maxLength) return 'password_too_long';
  return null;
}

export function isValidProvince(province) {
  return PROVINCES.includes(String(province || '').trim());
}

export async function findUserById(id) {
  return q.get(
    `SELECT id, email, name, whatsapp, photo_url, province, role, status, created_at,
            email_verified_at, last_login_at
       FROM users WHERE id = ?`,
    [id],
  );
}

export async function findUserByEmail(email) {
  return q.get(
    `SELECT id, email, name, whatsapp, photo_url, province, role, status, created_at,
            email_verified_at, last_login_at
       FROM users WHERE email = ?`,
    [normalizeEmail(email)],
  );
}

/** Incluye el hash de contraseña. Solo para comprobaciones internas de acceso. */
export async function findUserForAuth(email) {
  return q.get(
    `SELECT id, email, name, whatsapp, photo_url, province, role, status,
            password_hash, email_verified_at, password_updated_at, created_at, last_login_at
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
      `INSERT INTO users (email, role, status, email_verified_at, created_at, updated_at)
       VALUES (?, ?, 'active', ?, ?, ?)`,
      [normalized, isAdmin ? 'admin' : 'user', now, now, now],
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

let dummyHashPromise = null;
function getDummyHash() {
  if (!dummyHashPromise) dummyHashPromise = hashPassword(randomToken(24));
  return dummyHashPromise;
}

/**
 * Crea una cuenta pendiente de verificar. No inicia sesión: el acceso se
 * completa cuando se confirma el código enviado al correo.
 */
export async function registerUser({ email, name, whatsapp, province, password, ip }) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    return { ok: false, status: 400, error: 'invalid_email' };
  }

  const nameValue = cleanName(name);
  if (nameValue.length < 2) {
    return { ok: false, status: 400, error: 'invalid_name' };
  }

  const whatsappValue = cleanWhatsapp(whatsapp);
  if (!WHATSAPP_RE.test(whatsappValue)) {
    return { ok: false, status: 400, error: 'invalid_whatsapp' };
  }

  const provinceValue = String(province || '').trim();
  if (!isValidProvince(provinceValue)) {
    return { ok: false, status: 400, error: 'invalid_province' };
  }

  const pwdError = passwordError(password);
  if (pwdError) {
    return { ok: false, status: 400, error: pwdError };
  }

  const existing = await findUserForAuth(normalized);
  if (existing) {
    if (existing.status !== 'pending') {
      return { ok: false, status: 409, error: 'email_taken' };
    }
    // Ya hay un registro sin confirmar. No se pisa: el código va al correo real
    // y solo quien lo reciba puede activar la cuenta.
    return { ok: true, status: 200, user: await findUserById(existing.id) };
  }

  const passwordHash = await hashPassword(password);
  const now = nowIso();
  let userId;

  try {
    const inserted = await q.run(
      `INSERT INTO users
         (email, name, whatsapp, province, password_hash, password_updated_at, role, status,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [
        normalized,
        nameValue,
        whatsappValue,
        provinceValue,
        passwordHash,
        now,
        config.adminEmails.includes(normalized) ? 'admin' : 'user',
        now,
        now,
      ],
    );
    userId = inserted.lastInsertRowid;
  } catch (error) {
    if (isUniqueError(error)) {
      return { ok: false, status: 409, error: 'email_taken' };
    }
    throw error;
  }

  await q.run(
    `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, ip, created_at)
     VALUES (?, 'user.register', 'user', ?, ?, ?)`,
    [userId, String(userId), ip || null, now],
  );

  return { ok: true, status: 201, user: await findUserById(userId) };
}

export async function markEmailVerified(userId) {
  const now = nowIso();
  const result = await q.run(
    `UPDATE users
        SET status = 'active', email_verified_at = COALESCE(email_verified_at, ?), updated_at = ?
      WHERE id = ? AND status IN ('pending', 'active')`,
    [now, now, userId],
  );
  return { changed: result.changes === 1, user: await findUserById(userId) };
}

export async function setUserPassword(userId, password) {
  const pwdError = passwordError(password);
  if (pwdError) return { ok: false, status: 400, error: pwdError };
  const now = nowIso();
  const passwordHash = await hashPassword(password);
  await q.run(
    `UPDATE users SET password_hash = ?, password_updated_at = ?, updated_at = ? WHERE id = ?`,
    [passwordHash, now, now, userId],
  );
  return { ok: true, user: await findUserById(userId) };
}

/**
 * Comprueba correo + contraseña. Si el correo no existe igualmente se deriva un
 * hash ficticio para que el tiempo de respuesta no delate qué cuentas existen.
 */
export async function checkPassword(email, password) {
  const user = await findUserForAuth(email);
  const candidate = typeof password === 'string' ? password : '';
  const safeCandidate =
    candidate.length > config.password.maxLength ? randomToken(24) : candidate;
  const stored = user?.password_hash || (await getDummyHash());
  const matches = await verifyPassword(safeCandidate, stored);

  if (!user || !matches) {
    return { ok: false, status: 401, error: 'invalid_credentials' };
  }
  if (user.status === 'pending' || !user.email_verified_at) {
    return { ok: false, status: 403, error: 'email_unverified' };
  }
  if (user.status !== 'active') {
    return { ok: false, status: 403, error: 'user_blocked' };
  }
  return { ok: true, user };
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

export async function updateProfile(userId, { name, whatsapp, photoUrl, province }) {
  const cleanNameValue = cleanName(name);
  const cleanWhatsapp = String(whatsapp || '').trim().slice(0, 32);
  const cleanPhoto = String(photoUrl || '').trim().slice(0, 500);
  if (cleanPhoto && !/^https?:\/\//i.test(cleanPhoto)) {
    return { ok: false, error: 'invalid_photo' };
  }

  if (province !== undefined) {
    const cleanProvince = String(province || '').trim();
    if (cleanProvince && !isValidProvince(cleanProvince)) {
      return { ok: false, error: 'invalid_province' };
    }
    await q.run(
      `UPDATE users
          SET name = ?, whatsapp = ?, province = ?, photo_url = ?, updated_at = ?
        WHERE id = ?`,
      [
        cleanNameValue || null,
        cleanWhatsapp || null,
        cleanProvince || null,
        cleanPhoto || null,
        nowIso(),
        userId,
      ],
    );
  } else {
    await q.run(
      'UPDATE users SET name = ?, whatsapp = ?, photo_url = ?, updated_at = ? WHERE id = ?',
      [cleanNameValue || null, cleanWhatsapp || null, cleanPhoto || null, nowIso(), userId],
    );
  }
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
            u.id, u.email, u.name, u.whatsapp, u.photo_url, u.province, u.role, u.status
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
      province: row.province,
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
