import { createPrice, publishDuePrices } from '../../../../lib/prices.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireAdmin } from '../../../../lib/guard.js';

export const prerender = false;

export async function POST({ request, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request, 16 * 1024);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  try {
    const price = await createPrice({
      effectiveAt: body.effectiveAt,
      rate: body.rate,
      prices: body.prices,
      note: body.note,
      publishNow: Boolean(body.publishNow),
      scheduledFor: body.scheduledFor || null,
      createdBy: auth.user.id,
    });
    return json({ ok: true, price }, 201);
  } catch (error) {
    return fail(400, String(error.message || 'invalid_price'));
  }
}

export async function PUT({ locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  const published = await publishDuePrices();
  return json({ ok: true, published });
}
