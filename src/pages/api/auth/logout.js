import { clearSessionCookie, revokeSessionByToken } from '../../../lib/auth.js';
import { config } from '../../../lib/config.js';
import { safeRedirect } from '../../../lib/http.js';

export const prerender = false;

export async function POST({ cookies, request, url }) {
  const token = cookies.get(config.session.cookieName)?.value;
  if (token) await revokeSessionByToken(token);
  clearSessionCookie(cookies);
  let target = url.searchParams.get('next') || '/';
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      target = new URL(referer).pathname;
    } catch {
      /* referer inválido */
    }
  }
  return new Response(null, { status: 303, headers: { Location: safeRedirect(target) } });
}

export function GET() {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: { Allow: 'POST', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
