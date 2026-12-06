export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

export function fail(status, error, extra = {}) {
  return json({ ok: false, error, ...extra }, status);
}

export function ok(data = {}, status = 200) {
  return json({ ok: true, ...data }, status);
}

export function clientIp(request) {
  // El proxy de Hostinger añade la IP real al final de X-Forwarded-For. Usamos
  // ese valor y no el primero, que el cliente puede falsificar.
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return request.headers.get('cf-connecting-ip') || request.headers.get('x-real-ip') || null;
}

export function userAgent(request) {
  return request.headers.get('user-agent') || '';
}

/**
 * Defensa CSRF para peticiones que cambian estado: exige mismo origen cuando
 * el navegador lo declara. Los clientes sin cabeceras (curl, pruebas) siguen
 * pasando, pero un formulario o fetch cross-site no.
 */
export function isSameOrigin(request) {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host =
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      new URL(request.url).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export async function readJson(request, maxBytes = 32 * 1024) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > maxBytes) throw Object.assign(new Error('payload_too_large'), { status: 413 });
  const text = await request.text();
  if (!text) return {};
  if (text.length > maxBytes) throw Object.assign(new Error('payload_too_large'), { status: 413 });
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error('invalid_json'), { status: 400 });
  }
}

export function text(value, max = 500) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);
}

export function safeRedirect(path, fallback = '/') {
  const value = String(path || '');
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  return value;
}
