import { reportListing } from '../../../../lib/listings.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireUser } from '../../../../lib/guard.js';

export const prerender = false;

export async function POST({ request, params, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await reportListing(auth.user.id, Number(params.id), body.reason, body.note);
  if (!result.ok) return fail(result.status, result.error);
  return json({ ok: true }, result.status);
}
