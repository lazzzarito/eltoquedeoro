// Siembra única de producción desde la copia del repositorio.
//
// Se ejecuta después del despliegue, por ejemplo desde cron:
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/seed-prod.mjs
//
// No contiene secretos. No vuelve a sembrar si la base ya tiene precios, así
// que puede ejecutarse varias veces sin borrar datos reales. La base SQLite se
// guarda fuera de hbuilds para que sobreviva a los despliegues.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const marker = `${path.sep}hbuilds${path.sep}`;
const at = here.indexOf(marker);

if (at === -1) {
  console.error('Este script solo corre dentro de un despliegue de Hostinger (hbuilds).');
  process.exit(1);
}

const domainRoot = here.slice(0, at);
const dataDir = path.join(domainRoot, 'etdo-data');
fs.mkdirSync(dataDir, { recursive: true });

process.env.DATA_DIR = dataDir;
process.env.DB_DRIVER = 'sqlite';
process.env.NODE_ENV = 'production';
process.env.SEED_DEMO_CONFIRM = '1';

const dbPath = path.join(dataDir, 'etdo.sqlite');

const { DatabaseSync } = await import('node:sqlite');

let prices = 0;
try {
  const probe = new DatabaseSync(dbPath);
  prices = Number(probe.prepare('SELECT COUNT(*) AS n FROM prices').get()?.n || 0);
  probe.close();
} catch {
  // La base todavía no existe o no tiene tablas.
}

if (prices === 0) {
  console.log('Base vacía: sembrando datos de demostración...');
  await import('./seed-demo.mjs');
} else {
  console.log(`La base ya tiene ${prices} precios; no se siembra de nuevo.`);
}

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
let admin = null;

if (email && password) {
  const [{ q, resetDbForTests }, { hashPassword }, { passwordError }, { nowIso }] =
    await Promise.all([
      import('../src/lib/db/index.js'),
      import('../src/lib/crypto.js'),
      import('../src/lib/auth.js'),
      import('../src/lib/time.js'),
    ]);

  const error = passwordError(password);
  if (error) {
    console.error(error);
    process.exitCode = 1;
  } else {
    const now = nowIso();
    const hash = await hashPassword(password);
    const existing = await q.get('SELECT id FROM users WHERE email = ?', [email]);

    if (existing) {
      await q.run(
        `UPDATE users
            SET password_hash = ?, password_updated_at = ?, role = 'admin',
                status = 'active', email_verified_at = COALESCE(email_verified_at, ?),
                updated_at = ?
          WHERE id = ?`,
        [hash, now, now, now, existing.id],
      );
      await q.run('UPDATE sessions SET revoked_at = ? WHERE revoked_at IS NULL AND user_id = ?', [
        now,
        existing.id,
      ]);
    } else {
      await q.run(
        `INSERT INTO users
           (email, name, password_hash, password_updated_at, role, status,
            email_verified_at, created_at, updated_at)
         VALUES (?, 'Administración', ?, ?, 'admin', 'active', ?, ?, ?)`,
        [email, hash, now, now, now, now],
      );
    }

    await q.run("UPDATE users SET role = 'user', updated_at = ? WHERE role = 'admin' AND email <> ?", [
      now,
      email,
    ]);

    const row = await q.get('SELECT id FROM users WHERE email = ?', [email]);
    await q.run(
      `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
       VALUES (?, 'admin.bootstrap', 'user', ?, ?)`,
      [row?.id || null, String(row?.id || ''), now],
    );
    await resetDbForTests();
    admin = email;
  }
}

try {
  const end = new DatabaseSync(dbPath);
  end.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  const count = (sql) => Number(end.prepare(sql).get()?.n || 0);
  const summary = {
    prices: count('SELECT COUNT(*) AS n FROM prices'),
    users: count('SELECT COUNT(*) AS n FROM users'),
    admins: count("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'"),
    listings: count("SELECT COUNT(*) AS n FROM listings WHERE status = 'active'"),
    posts: count("SELECT COUNT(*) AS n FROM posts WHERE status = 'published'"),
  };
  end.close();
  console.log(`Listo. Data: ${dataDir}`);
  if (admin) console.log(`Administrador listo: ${admin}`);
  console.log(JSON.stringify(summary));
} catch (error) {
  console.error('No se pudo verificar la base:', error?.message || error);
  process.exitCode = 1;
}
