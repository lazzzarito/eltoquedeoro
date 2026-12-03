import { createSession, setSessionCookie } from '../../../lib/auth.js';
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
    ip: clientIp(request),
  });
  if (!result.ok) return fail(result.status, result.error);

  const session = await createSession(result.user.id, {
    ip: clientIp(request),
    userAgent: userAgent(request),
  });
  setSessionCookie(cookies, session.token);
  return json({
    ok: true,
    user: {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: result.user.role,
    },
  });
}
