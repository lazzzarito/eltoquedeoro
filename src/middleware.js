import { defineMiddleware } from 'astro:middleware';
import { getSessionUser } from './lib/auth.js';
import { assertServerSecrets, config } from './lib/config.js';
import { isSameOrigin } from './lib/http.js';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export const onRequest = defineMiddleware(async (context, next) => {
  assertServerSecrets();

  if (
    context.url.pathname.startsWith('/api/') &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(context.request.method) &&
    !isSameOrigin(context.request)
  ) {
    return new Response(JSON.stringify({ ok: false, error: 'forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const session = await getSessionUser(context.cookies);
  context.locals.user = session?.user || null;
  context.locals.session = session?.session || null;

  const response = await next();

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!response.headers.has(name)) response.headers.set(name, value);
  }
  const path = context.url.pathname;
  if (
    context.locals.user ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path.startsWith('/api/')
  ) {
    if (!response.headers.has('Cache-Control')) {
      response.headers.set('Cache-Control', 'private, no-store');
    }
  }
  if (config.isProd && !response.headers.has('Strict-Transport-Security')) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return response;
});
