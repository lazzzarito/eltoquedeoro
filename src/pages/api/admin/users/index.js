import { adminListUsers, adminSetUserDirectoryHidden, adminSetUserVerification } from '../../../../lib/auth.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireAdmin } from '../../../../lib/guard.js';

export const prerender = false;

export async function GET({ url, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  const limit = Number(url.searchParams.get('limit')) || 200;
  return json({ ok: true, users: await adminListUsers({ limit }) });
}

export async function PATCH({ request, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const id = Number(body.id);
  if (!Number.isFinite(id) || id <= 0) return fail(400, 'invalid_user');
  if (body.directoryHidden !== undefined) {
    const result = await adminSetUserDirectoryHidden(id, {
      hidden: Boolean(body.directoryHidden),
      actorId: auth.user.id,
    });
    if (!result.ok) return fail(result.status, result.error);
    return json({ ok: true, user: result.user });
  }
  const result = await adminSetUserVerification(id, {
    verified: Boolean(body.verified),
    category: body.category,
    months: body.months,
    actorId: auth.user.id,
  });
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true, user: result.user });
}
