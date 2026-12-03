import { deletePrice, publishPrice, updatePrice } from '../../../../lib/prices.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireAdmin } from '../../../../lib/guard.js';

export const prerender = false;

export async function PATCH({ request, params, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request, 16 * 1024);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const id = Number(params.id);
  try {
    if (body.action === 'publish') {
      return json({ ok: true, price: await publishPrice(id) });
    }
    const price = await updatePrice(id, {
      rate: body.rate,
      prices: body.prices,
      note: body.note,
      status: body.status,
      effectiveAt: body.effectiveAt,
      scheduledFor: body.scheduledFor,
    });
    return json({ ok: true, price });
  } catch (error) {
    return fail(400, String(error.message || 'invalid_price'));
  }
}

export async function DELETE({ params, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  await deletePrice(Number(params.id));
  return json({ ok: true });
}
