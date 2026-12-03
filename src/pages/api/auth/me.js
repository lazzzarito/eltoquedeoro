import { getNotificationPrefs } from '../../../lib/notifications.js';
import { fail, json } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function GET({ locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  return json({
    ok: true,
    user: auth.user,
    prefs: await getNotificationPrefs(auth.user.id),
  });
}
