import { requestOtp } from '../../../lib/otp.js';
import { clientIp, fail, json, readJson, userAgent } from '../../../lib/http.js';

export const prerender = false;

export async function POST({ request }) {
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await requestOtp({
    email: body.email,
    purpose: body.purpose,
    lang: body.lang === 'en' ? 'en' : 'es',
    ip: clientIp(request),
    userAgent: userAgent(request),
  });
  if (!result.ok) {
    return fail(result.status, result.error, result.retryAfter ? { retryAfter: result.retryAfter } : {});
  }
  return json({
    ok: true,
    sent: result.sent !== false,
    expiresAt: result.expiresAt,
    ...(result.devCode ? { devCode: result.devCode } : {}),
  });
}
