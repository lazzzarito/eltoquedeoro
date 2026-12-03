import { buildHistoryPayload } from '../../lib/prices.js';

export const prerender = false;

export async function GET() {
  const payload = await buildHistoryPayload();
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
    },
  });
}
