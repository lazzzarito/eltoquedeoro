import { q, isUniqueError } from './db/index.js';
import { config } from './config.js';
import { hmac, randomInt, safeEqual } from './crypto.js';
import { addMinutes, isPast, nowIso } from './time.js';
import { normalizeEmail, isValidEmail, findOrCreateUser, touchLogin } from './auth.js';
import { rateLimit } from './rate-limit.js';
import { queueOtpMail } from './mail.js';

// Sin caracteres ambiguos (0/O, 1/I/L) para que el código se pueda dictar.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DIGITS = '23456789';
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';

export function generateOtpCode() {
  const chars = [];
  for (let i = 0; i < config.otp.length; i += 1) {
    chars.push(ALPHABET[randomInt(ALPHABET.length)]);
  }
  // Garantiza al menos una letra y un número, como pide el producto.
  const hasDigit = chars.some((c) => DIGITS.includes(c));
  const hasLetter = chars.some((c) => LETTERS.includes(c));
  if (!hasDigit) chars[randomInt(chars.length)] = DIGITS[randomInt(DIGITS.length)];
  if (!hasLetter) chars[randomInt(chars.length)] = LETTERS[randomInt(LETTERS.length)];
  return chars.join('');
}

export function normalizeOtpCode(code) {
  return String(code || '')
    .toUpperCase()
    .replace(/[\s-]/g, '');
}

export function hashOtpCode(code) {
  return hmac(`otp:${normalizeOtpCode(code)}`);
}

/**
 * Crea un OTP nuevo. No revela si el correo existe: el usuario se crea recién
 * al verificar. Devuelve el código solo cuando el modo desarrollo lo permite.
 */
export async function requestOtp({ email, ip, userAgent, lang = 'es' }) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    return { ok: false, status: 400, error: 'invalid_email' };
  }

  const emailLimit = await rateLimit(
    `otp:email:${normalized}`,
    config.otp.maxPerEmailPerHour,
    3600,
  );
  if (!emailLimit.allowed) {
    return { ok: false, status: 429, error: 'rate_limited', retryAfter: emailLimit.retryAfter };
  }
  if (ip) {
    const ipLimit = await rateLimit(`otp:ip:${ip}`, config.otp.maxPerIpPerHour, 3600);
    if (!ipLimit.allowed) {
      return { ok: false, status: 429, error: 'rate_limited', retryAfter: ipLimit.retryAfter };
    }
  }

  const now = nowIso();
  const expiresAt = addMinutes(now, config.otp.ttlMinutes);

  // Un solo código activo por correo. El anterior deja de servir.
  await q.run(
    `UPDATE otp_codes SET consumed_at = ? WHERE email = ? AND consumed_at IS NULL`,
    [now, normalized],
  );

  let code = null;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const candidate = generateOtpCode();
    try {
      await q.run(
        `INSERT INTO otp_codes (email, code_hash, purpose, created_at, expires_at, ip, user_agent)
         VALUES (?, ?, 'login', ?, ?, ?, ?)`,
        [normalized, hashOtpCode(candidate), now, expiresAt, ip || null, (userAgent || '').slice(0, 300) || null],
      );
      code = candidate;
      break;
    } catch (error) {
      if (!isUniqueError(error)) throw error;
      // Colisión histórica: se genera otro código, nunca se reutiliza.
    }
  }

  if (!code) {
    return { ok: false, status: 500, error: 'otp_generation_failed' };
  }

  await queueOtpMail({ to: normalized, code, lang });

  return {
    ok: true,
    status: 200,
    expiresAt,
    devCode: config.authDevShowCode ? code : undefined,
  };
}

/**
 * Verifica y consume un OTP. Tras 5 intentos fallidos el código queda
 * inservible y hay que pedir otro.
 */
export async function verifyOtp({ email, code, ip }) {
  const normalized = normalizeEmail(email);
  const normalizedCode = normalizeOtpCode(code);
  const row = await q.get(
    `SELECT * FROM otp_codes
      WHERE email = ?
      ORDER BY id DESC LIMIT 1`,
    [normalized],
  );

  if (!row) return { ok: false, status: 400, error: 'code_not_found' };
  if (row.consumed_at) return { ok: false, status: 400, error: 'code_used' };
  if (isPast(row.expires_at)) {
    return { ok: false, status: 400, error: 'code_expired' };
  }
  if (Number(row.attempts) >= config.otp.maxAttempts) {
    await q.run('UPDATE otp_codes SET consumed_at = ? WHERE id = ?', [nowIso(), row.id]);
    return { ok: false, status: 400, error: 'too_many_attempts' };
  }

  const attemptNow = nowIso();
  if (!safeEqual(row.code_hash, hashOtpCode(normalizedCode))) {
    await q.run('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?', [row.id]);
    return { ok: false, status: 400, error: 'code_invalid' };
  }

  // Consumo atómico: si otra petición lo usó primero, esta falla.
  const consumed = await q.run(
    `UPDATE otp_codes SET consumed_at = ?, attempts = attempts + 1
      WHERE id = ? AND consumed_at IS NULL`,
    [attemptNow, row.id],
  );
  if (consumed.changes !== 1) {
    return { ok: false, status: 400, error: 'code_used' };
  }

  const user = await findOrCreateUser(normalized, { ip });
  if (user.status !== 'active') {
    return { ok: false, status: 403, error: 'user_blocked' };
  }
  await touchLogin(user.id, ip);
  return { ok: true, status: 200, user };
}

export async function cleanupExpiredOtp() {
  // Nunca se borran los códigos: la tabla es el registro de no repetición.
  // Solo se marcan como consumidos los que ya caducaron.
  const now = nowIso();
  await q.run(
    `UPDATE otp_codes SET consumed_at = ? WHERE consumed_at IS NULL AND expires_at < ?`,
    [now, now],
  );
}
