import {
  createSession,
  findUserByEmail,
  markEmailVerified,
  setSessionCookie,
  touchLogin,
} from '../../../lib/auth.js';
import { verifyOtp } from '../../../lib/otp.js';
import { clientIp, fail, json, readJson, userAgent } from '../../../lib/http.js';

export const prerender = false;

export async function POST({ request, cookies }) {
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }

  const result = await verifyOtp({
    email: body.email,
    code: body.code,
    purpose: body.purpose,
  });
  if (!result.ok) return fail(result.status, result.error);

  let user = await findUserByEmail(result.email);
  if (!user) return fail(400, 'code_not_found');

  if (result.purpose === 'register') {
    if (user.status !== 'pending' && user.status !== 'active') {
      return fail(403, 'user_blocked');
    }
    const verified = await markEmailVerified(user.id);
    if (!verified.changed) return fail(403, 'user_blocked');
    user = verified.user;
  } else if (result.purpose === 'login') {
    if (user.status !== 'active') return fail(403, 'user_blocked');
    if (!user.email_verified_at) return fail(403, 'email_unverified');
  } else {
    return fail(400, 'use_reset_endpoint');
  }

  const ip = clientIp(request);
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
