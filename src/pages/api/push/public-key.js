import { publicVapidKey, pushConfigured } from '../../../lib/push.js';
import { json } from '../../../lib/http.js';

export const prerender = false;

export function GET() {
  return json({ ok: true, configured: pushConfigured(), key: publicVapidKey() || null });
}
