import { adminSetListing } from '../../../../lib/listings.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireAdmin } from '../../../../lib/guard.js';

export const prerender = false;

export async function PATCH({ request, params, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await adminSetListing(Number(params.id), {
    status: body.status,
    featured: body.featured,
  });
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true, listing: result.listing });
}

export async function DELETE({ params, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  const result = await adminSetListing(Number(params.id), { status: 'removed' });
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true });
}
