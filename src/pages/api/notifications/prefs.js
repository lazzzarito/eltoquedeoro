import { setNotificationPrefs } from '../../../lib/notifications.js';
import { fail, json, readJson } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function POST({ request, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const prefs = await setNotificationPrefs(auth.user.id, {
    emailMode: body.emailMode,
    pushMode: body.pushMode,
  });
  return json({ ok: true, prefs });
}
