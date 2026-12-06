import { updateProfile } from '../../../lib/auth.js';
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
  const result = await updateProfile(auth.user.id, {
    name: body.name,
    whatsapp: body.whatsapp,
    province: body.province,
    photoUrl: body.photoUrl,
  });
  if (!result.ok) return fail(400, result.error);
  return json({ ok: true, user: result.user });
}
