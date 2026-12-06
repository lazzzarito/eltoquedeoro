import { checkPassword, normalizeEmail, isValidEmail } from '../../../lib/auth.js';
import { requestOtp } from '../../../lib/otp.js';
import { rateLimit } from '../../../lib/rate-limit.js';
import { clientIp, fail, json, readJson, userAgent } from '../../../lib/http.js';
import { config } from '../../../lib/config.js';

export const prerender = false;

export async function POST({ request }) {
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }

  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) return fail(400, 'invalid_email');

  const windowSeconds = config.auth.loginWindowMinutes * 60;
  const emailLimit = await rateLimit(
    `login:email:${email}`,
    config.auth.maxLoginPerEmail,
    windowSeconds,
  );
  if (!emailLimit.allowed) {
    return fail(429, 'rate_limited', { retryAfter: emailLimit.retryAfter });
  }

  const ip = clientIp(request);
  if (ip) {
    const ipLimit = await rateLimit(
      `login:ip:${ip}`,
      config.auth.maxLoginPerIp,
      windowSeconds,
    );
    if (!ipLimit.allowed) {
      return fail(429, 'rate_limited', { retryAfter: ipLimit.retryAfter });
    }
  }

  const check = await checkPassword(email, body.password);

  if (!check.ok) {
    // La contraseña era correcta pero falta confirmar el correo: reenviamos el
    // código de activación en lugar de dejar al usuario en un callejón.
    if (check.error === 'email_unverified') {
      const otp = await requestOtp({
        email,
        purpose: 'register',
        lang: body.lang === 'en' ? 'en' : 'es',
        ip,
        userAgent: userAgent(request),
      });
      if (!otp.ok) {
        return fail(otp.status, otp.error, otp.retryAfter ? { retryAfter: otp.retryAfter } : {});
      }
      return json({
        ok: true,
        needsVerification: true,
        purpose: 'register',
        expiresAt: otp.expiresAt,
        ...(otp.devCode ? { devCode: otp.devCode } : {}),
      });
    }
    return fail(check.status, check.error);
  }

  const otp = await requestOtp({
    email,
    purpose: 'login',
    lang: body.lang === 'en' ? 'en' : 'es',
    ip,
    userAgent: userAgent(request),
  });
  if (!otp.ok) {
    return fail(otp.status, otp.error, otp.retryAfter ? { retryAfter: otp.retryAfter } : {});
  }

  return json({
    ok: true,
    otpRequired: true,
    purpose: 'login',
    expiresAt: otp.expiresAt,
    ...(otp.devCode ? { devCode: otp.devCode } : {}),
  });
}
