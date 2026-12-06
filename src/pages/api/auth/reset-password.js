import {
  createSession,
  findUserByEmail,
  revokeAllSessions,
  setSessionCookie,
  setUserPassword,
  touchLogin,
} from '../../../lib/auth.js';
import { verifyOtp } from '../../../lib/otp.js';
import { rateLimit } from '../../../lib/rate-limit.js';
import { clientIp, fail, json, readJson, userAgent } from '../../../lib/http.js';
import { config } from '../../../lib/config.js';

export const prerender = false;

export async function POST({ request, cookies }) {
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }

  const ip = clientIp(request);
  if (ip) {
    const limit = await rateLimit(
      `reset:ip:${ip}`,
      config.auth.maxLoginPerEmail,
      config.auth.loginWindowMinutes * 60,
    );
    if (!limit.allowed) {
      return fail(429, 'rate_limited', { retryAfter: limit.retryAfter });
    }
  }

  const verification = await verifyOtp({
    email: body.email,
    code: body.code,
    purpose: 'reset',
  });
  if (!verification.ok) return fail(verification.status, verification.error);

  const user = await findUserByEmail(verification.email);
  if (!user || user.status !== 'active') return fail(400, 'code_not_found');

  const updated = await setUserPassword(user.id, body.password);
  if (!updated.ok) return fail(updated.status, updated.error);

  // Una contraseña nueva invalida todas las sesiones abiertas.
  await revokeAllSessions(user.id);
  await touchLogin(user.id, ip);
  const session = await createSession(user.id, {
    ip,
    userAgent: userAgent(request),
  });
  setSessionCookie(cookies, session.token);

  return json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      whatsapp: user.whatsapp,
      province: user.province,
      role: user.role,
    },
  });
}
