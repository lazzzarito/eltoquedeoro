import { setListingStatus, updateListing } from '../../../lib/listings.js';
import { fail, json, readJson } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function PATCH({ request, params, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const id = Number(params.id);
  const result = body.status
    ? await setListingStatus(auth.user.id, id, body.status)
    : await updateListing(auth.user.id, id, body);
  if (!result.ok) {
    return fail(result.status, result.error, result.fields ? { fields: result.fields } : {});
  }
  return json({ ok: true, listing: result.listing });
}

export async function DELETE({ params, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  const result = await setListingStatus(auth.user.id, Number(params.id), 'deleted');
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true });
}
