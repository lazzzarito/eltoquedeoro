import { q } from '../../lib/db/index.js';

export const prerender = false;

export async function GET() {
  let db = 'ok';
  try {
    await q.get('SELECT 1 AS ok');
  } catch {
    db = 'error';
  }
  const body = {
    ok: db === 'ok',
    app: 'el-toque-de-oro',
    db,
    time: new Date().toISOString(),
  };
  return new Response(JSON.stringify(body), {
    status: body.ok ? 200 : 503,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
