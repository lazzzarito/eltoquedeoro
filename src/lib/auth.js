import { q, isUniqueError } from './db/index.js';
import { config } from './config.js';
import { addDays, isPast, nowIso, minutesBetween } from './time.js';
import { hashPassword, hmac, randomToken, verifyPassword } from './crypto.js';
import { PROVINCES, isValidAccountCategory } from './constants.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_RE = /^\+?[0-9][0-9 ()-]{6,30}$/;

const USER_FIELDS = `id, email, name, whatsapp, photo_url, province, role, status,
  verified, verified_at, verified_until, account_category,
  directory_opt_in, directory_bio, directory_hidden, directory_since,
  created_at, email_verified_at, last_login_at`;

/** La verificación caduca sola: si el premium venció, la cuenta deja de estar verificada. */
export function isAccountVerified(user) {
  if (!user || !user.verified) return false;
  if (user.verified_until && isPast(user.verified_until)) return false;
  return true;
}

/** Datos mínimos para que una ficha del directorio sea útil. */
export function missingDirectoryFields(user) {
  if (!user) return ['account'];
  const missing = [];
  if (!String(user.whatsapp || '').trim()) missing.push('whatsapp');
  if (!String(user.province || '').trim()) missing.push('province');
  if (!String(user.account_category || '').trim()) missing.push('category');
  return missing;
}

/**
 * Una ficha solo es pública si la cuenta sigue verificada, aceptó aparecer,
 * no fue ocultada por moderación y tiene los datos mínimos.
 */
export function isDirectoryVisible(user) {
  if (!user || user.role === 'admin') return false;
  if (!isAccountVerified(user)) return false;
  if (!user.directory_opt_in || user.directory_hidden) return false;
  return missingDirectoryFields(user).length === 0;
}

function withVerification(user) {
  if (!user) return null;
  const verified = isAccountVerified(user);
  return {
    ...user,
    verified: verified ? 1 : 0,
    account_category: verified ? user.account_category || null : null,
  };
}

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
  return withVerification(
    await q.get(`SELECT ${USER_FIELDS} FROM users WHERE id = ?`, [id]),
  );
}

export async function findUserByEmail(email) {
  return withVerification(
    await q.get(`SELECT ${USER_FIELDS} FROM users WHERE email = ?`, [normalizeEmail(email)]),
  );
}

/** Incluye el hash de contraseña. Solo para comprobaciones internas de acceso. */
export async function findUserForAuth(email) {
  return withVerification(
    await q.get(
      `SELECT ${USER_FIELDS}, password_hash, password_updated_at
         FROM users WHERE email = ?`,
      [normalizeEmail(email)],
    ),
  );
}

/** Crea o devuelve el usuario. El rol de administrador solo lo asigna el script de alta. */
export async function findOrCreateUser(email, meta = {}) {
  const normalized = normalizeEmail(email);
  const existing = await findUserByEmail(normalized);
  if (existing) return existing;

  const now = nowIso();
  let userId;
  try {
    const { lastInsertRowid } = await q.run(
      `INSERT INTO users (email, role, status, email_verified_at, created_at, updated_at)
       VALUES (?, 'user', 'active', ?, ?, ?)`,
      [normalized, now, now, now],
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
        'user',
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
  const whatsappValue = String(whatsapp || '').trim().slice(0, 32);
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
        whatsappValue || null,
        cleanProvince || null,
        cleanPhoto || null,
        nowIso(),
        userId,
      ],
    );
  } else {
    await q.run(
      'UPDATE users SET name = ?, whatsapp = ?, photo_url = ?, updated_at = ? WHERE id = ?',
      [cleanNameValue || null, whatsappValue || null, cleanPhoto || null, nowIso(), userId],
    );
  }
  return { ok: true, user: await findUserById(userId) };
}

/** Solo una cuenta verificada puede elegir categoría de mercado. */
export async function setAccountCategory(userId, category) {
  const user = await findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'not_found' };
  if (!isAccountVerified(user)) return { ok: false, status: 403, error: 'not_verified' };
  const clean = String(category || '').trim();
  if (clean && !isValidAccountCategory(clean)) {
    return { ok: false, status: 400, error: 'invalid_category' };
  }
  await q.run('UPDATE users SET account_category = ?, updated_at = ? WHERE id = ?', [
    clean || null,
    nowIso(),
    userId,
  ]);
  return { ok: true, user: await findUserById(userId) };
}

/**
 * Activa o desactiva la ficha pública del directorio. El consentimiento es del
 * usuario: el administrador solo puede ocultarla, nunca publicarla por él.
 */
export async function setDirectoryOptIn(userId, { optIn, bio }) {
  const user = await findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'not_found' };
  if (user.role === 'admin') return { ok: false, status: 403, error: 'admin_not_listable' };
  if (!isAccountVerified(user)) return { ok: false, status: 403, error: 'not_verified' };

  const cleanBio = String(bio ?? user.directory_bio ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, 281);
  if (cleanBio.length > 280) return { ok: false, status: 400, error: 'bio_too_long' };

  const enable = Boolean(optIn);
  if (enable) {
    const missing = missingDirectoryFields(user);
    if (missing.length) return { ok: false, status: 400, error: `missing_${missing[0]}` };
  }

  const now = nowIso();
  const since = enable ? user.directory_since || now : null;
  await q.run(
    `UPDATE users
        SET directory_opt_in = ?, directory_bio = ?, directory_since = ?, updated_at = ?
      WHERE id = ?`,
    [enable ? 1 : 0, cleanBio || null, since, now, userId],
  );
  return { ok: true, user: await findUserById(userId) };
}

/* ----------------------------- administración ----------------------------- */

export async function adminListUsers({ limit = 200 } = {}) {
  const rows = await q.all(
    `SELECT u.id, u.email, u.name, u.whatsapp, u.photo_url, u.province, u.role, u.status,
            u.verified, u.verified_at, u.verified_until, u.account_category,
            u.directory_opt_in, u.directory_bio, u.directory_hidden, u.directory_since,
            u.created_at, u.last_login_at,
            (SELECT COUNT(*) FROM listings l WHERE l.user_id = u.id AND l.status = 'active') AS listing_count
       FROM users u
      ORDER BY u.created_at DESC
      LIMIT ?`,
    [limit],
  );
  return rows.map((row) => {
    const account = withVerification(row);
    return {
      ...account,
      listing_count: Number(row.listing_count || 0),
      directory_visible: isDirectoryVisible(account),
    };
  });
}

export async function adminSetUserVerification(id, { verified, category, months = 12, actorId = null }) {
  const current = await findUserById(id);
  if (!current) return { ok: false, status: 404, error: 'not_found' };
  if (current.role === 'admin') {
    return { ok: false, status: 400, error: 'admin_not_verifiable' };
  }

  const now = nowIso();
  if (!verified) {
    await q.run(
      `UPDATE users SET verified = 0, verified_at = NULL, verified_until = NULL,
              account_category = NULL, updated_at = ? WHERE id = ?`,
      [now, id],
    );
  } else {
    const cleanCategory = String(category ?? current.account_category ?? '').trim();
    if (cleanCategory && !isValidAccountCategory(cleanCategory)) {
      return { ok: false, status: 400, error: 'invalid_category' };
    }
    const duration = Math.min(36, Math.max(1, Number(months) || 12));
    await q.run(
      `UPDATE users SET verified = 1, verified_at = COALESCE(verified_at, ?), verified_until = ?,
              account_category = ?, updated_at = ? WHERE id = ?`,
      [now, addDays(now, duration * 30), cleanCategory || null, now, id],
    );
  }

  if (actorId) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, ?, 'user', ?, ?)`,
      [actorId, verified ? 'user.verify' : 'user.unverify', String(id), now],
    );
  }
  return { ok: true, user: await findUserById(id) };
}

/** Moderación: el admin puede ocultar una ficha, nunca publicarla por el usuario. */
export async function adminSetUserDirectoryHidden(id, { hidden, actorId = null }) {
  const current = await findUserById(id);
  if (!current) return { ok: false, status: 404, error: 'not_found' };
  if (current.role === 'admin') return { ok: false, status: 400, error: 'admin_not_listable' };

  const now = nowIso();
  await q.run('UPDATE users SET directory_hidden = ?, updated_at = ? WHERE id = ?', [
    hidden ? 1 : 0,
    now,
    id,
  ]);

  if (actorId) {
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, ?, 'user', ?, ?)`,
      [actorId, hidden ? 'user.directory_hide' : 'user.directory_show', String(id), now],
    );
  }
  return { ok: true, user: await findUserById(id) };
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
            u.id, u.email, u.name, u.whatsapp, u.photo_url, u.province, u.role, u.status,
            u.verified, u.verified_at, u.verified_until, u.account_category,
            u.directory_opt_in, u.directory_bio, u.directory_hidden, u.directory_since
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
    user: withVerification({
      id: row.id,
      email: row.email,
      name: row.name,
      whatsapp: row.whatsapp,
      photo_url: row.photo_url,
      province: row.province,
      role: row.role,
      status: row.status,
      verified: row.verified,
      verified_at: row.verified_at,
      verified_until: row.verified_until,
      account_category: row.account_category,
      directory_opt_in: row.directory_opt_in,
      directory_bio: row.directory_bio,
      directory_hidden: row.directory_hidden,
      directory_since: row.directory_since,
    }),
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
