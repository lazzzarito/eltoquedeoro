import { registerUser } from '../../../lib/auth.js';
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

  const ip = clientIp(request);
  if (ip) {
    const limit = await rateLimit(
      `register:ip:${ip}`,
      config.auth.maxRegisterPerIp,
      3600,
    );
    if (!limit.allowed) {
      return fail(429, 'rate_limited', { retryAfter: limit.retryAfter });
    }
  }

  const result = await registerUser({
    email: body.email,
    name: body.name,
    whatsapp: body.whatsapp,
    province: body.province,
    password: body.password,
    ip,
  });
  if (!result.ok) return fail(result.status, result.error);

  const otp = await requestOtp({
    email: result.user.email,
    purpose: 'register',
    lang: body.lang === 'en' ? 'en' : 'es',
    ip,
    userAgent: userAgent(request),
  });
  if (!otp.ok) {
    return fail(otp.status, otp.error, otp.retryAfter ? { retryAfter: otp.retryAfter } : {});
  }

  return json(
    {
      ok: true,
      needsVerification: true,
      purpose: 'register',
      expiresAt: otp.expiresAt,
      ...(otp.devCode ? { devCode: otp.devCode } : {}),
    },
    201,
  );
}
