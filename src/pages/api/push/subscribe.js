import { saveSubscription } from '../../../lib/push.js';
import { fail, json, readJson, userAgent } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function POST({ request, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request, 16 * 1024);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  try {
    await saveSubscription(auth.user.id, body.subscription, userAgent(request));
  } catch (error) {
    return fail(400, String(error.message || 'invalid_subscription'));
  }
  return json({ ok: true });
}
