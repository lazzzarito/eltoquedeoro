import { createListing, listActiveListings } from '../../../lib/listings.js';
import { fail, json, readJson } from '../../../lib/http.js';
import { requireUser } from '../../../lib/guard.js';

export const prerender = false;

export async function GET({ url }) {
  const listings = await listActiveListings({
    kind: url.searchParams.get('kind'),
    province: url.searchParams.get('province'),
    kilates: url.searchParams.get('kilates'),
    limit: 60,
  });
  return json({ ok: true, listings });
}

export async function POST({ request, locals }) {
  const auth = requireUser(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await createListing(auth.user.id, body);
  if (!result.ok) {
    return fail(result.status, result.error, result.fields ? { fields: result.fields } : {});
  }
  return json({ ok: true, listing: result.listing }, 201);
}
