import { adminListPosts, createPost } from '../../../../lib/blog-db.js';
import { fail, json, readJson } from '../../../../lib/http.js';
import { requireAdmin } from '../../../../lib/guard.js';

export const prerender = false;

export async function GET({ locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  return json({ ok: true, posts: await adminListPosts(120) });
}

export async function POST({ request, locals }) {
  const auth = requireAdmin(locals);
  if (!auth.ok) return fail(auth.status, auth.error);
  let body;
  try {
    body = await readJson(request, 256 * 1024);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }
  const result = await createPost(body, auth.user.id);
  if (!result.ok) {
    return fail(result.status, result.error, result.fields ? { fields: result.fields } : {});
  }
  return json({ ok: true, post: result.post }, 201);
}
