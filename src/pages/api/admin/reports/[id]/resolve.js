import { resolveReport } from '../../../../../lib/listings.js';
import { fail, json } from '../../../../../lib/http.js';
import { requireAdmin } from '../../../../../lib/guard.js';

export const prerender = false;

export async function POST({ params, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  await resolveReport(Number(params.id));
  return json({ ok: true });
}
