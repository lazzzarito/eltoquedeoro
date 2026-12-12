import { setDirectoryOptIn } from '../../../lib/auth.js';
import { fail, json, readJson } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function PATCH({ request, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await setDirectoryOptIn(auth.user.id, {
    optIn: Boolean(body.optIn),
    bio: body.bio,
  });
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true, user: result.user });
}
