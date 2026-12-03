export function wantsJson(request) {
  return (request.headers.get('accept') || '').includes('application/json');
}

export function requireUser(locals) {
  if (!locals.user) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }
  return { ok: true, user: locals.user };
}

export function requireAdmin(locals) {
  if (!locals.user) return { ok: false, status: 401, error: 'unauthorized' };
  if (locals.user.role !== 'admin') return { ok: false, status: 403, error: 'forbidden' };
  return { ok: true, user: locals.user };
}
