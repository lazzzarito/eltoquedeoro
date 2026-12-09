import { q } from '../../lib/db/index.js';
import { config } from '../../lib/config.js';

export const prerender = false;

export async function GET() {
  let db = 'ok';
  let mailQueue = { pending: 0, failed: 0 };
  try {
    await q.get('SELECT 1 AS ok');
    const row = await q.get(
      `SELECT
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed
       FROM jobs`,
    );
    mailQueue = { pending: Number(row?.pending || 0), failed: Number(row?.failed || 0) };
  } catch {
    db = 'error';
  }
  const body = {
    ok: db === 'ok',
    app: 'el-toque-de-oro',
    db,
    mail: config.smtp.host && config.smtp.user ? 'configured' : 'missing',
    mailQueue,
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
