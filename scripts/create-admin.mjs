// Alta y recuperación del único administrador.
//
// Uso recomendado en el servidor (la contraseña no queda en el repositorio):
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/create-admin.mjs
//
// También acepta un hash ya calculado:
//   ADMIN_EMAIL=... ADMIN_PASSWORD_HASH='scrypt$...' node scripts/create-admin.mjs
//
// Para generar el hash sin crear la cuenta:
//   ADMIN_PASSWORD=... node scripts/create-admin.mjs --hash

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { q, resetDbForTests } from '../src/lib/db/index.js';
import { config } from '../src/lib/config.js';
import { hashPassword } from '../src/lib/crypto.js';
import { normalizeEmail, isValidEmail, passwordError } from '../src/lib/auth.js';
import { nowIso } from '../src/lib/time.js';

const args = new Set(process.argv.slice(2));
const onlyHash = args.has('--hash');

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

async function ask(question) {
  const rl = readline.createInterface({ input, output, terminal: true });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

async function main() {
  let email = normalizeEmail(process.env.ADMIN_EMAIL || '');
  let password = process.env.ADMIN_PASSWORD || '';
  let providedHash = String(process.env.ADMIN_PASSWORD_HASH || '').trim();

  if (onlyHash) {
    if (!password) password = await ask('Contraseña del administrador: ');
    const error = passwordError(password);
    if (error) return fail(error);
    console.log(await hashPassword(password));
    return;
  }

  if (!email) email = normalizeEmail(await ask('Correo del administrador: '));
  if (!isValidEmail(email)) return fail('Correo inválido.');

  if (!providedHash) {
    if (!password) password = await ask('Contraseña del administrador: ');
    const error = passwordError(password);
    if (error) return fail(error);
    providedHash = await hashPassword(password);
  } else if (!/^scrypt\$/.test(providedHash)) {
    return fail('ADMIN_PASSWORD_HASH no tiene el formato esperado.');
  }

  const now = nowIso();
  const existing = await q.get('SELECT id, role FROM users WHERE email = ?', [email]);
  if (existing) {
    await q.run(
      `UPDATE users
          SET password_hash = ?, password_updated_at = ?, role = 'admin', status = 'active',
              email_verified_at = COALESCE(email_verified_at, ?), updated_at = ?
        WHERE id = ?`,
      [providedHash, now, now, now, existing.id],
    );
  } else {
    await q.run(
      `INSERT INTO users
         (email, name, password_hash, password_updated_at, role, status,
          email_verified_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'admin', 'active', ?, ?, ?)`,
      [email, 'Administración', providedHash, now, now, now, now],
    );
  }

  // Solo un administrador: cualquier otra cuenta con ese rol baja a usuario.
  const previousAdmins = await q.all(
    "SELECT id FROM users WHERE role = 'admin' AND email <> ?",
    [email],
  );
  const demoted = await q.run(
    `UPDATE users SET role = 'user', updated_at = ?
      WHERE role = 'admin' AND email <> ?`,
    [now, email],
  );
  for (const previous of previousAdmins) {
    await q.run(
      'UPDATE sessions SET revoked_at = ? WHERE revoked_at IS NULL AND user_id = ?',
      [now, previous.id],
    );
  }

  const admin = await q.get('SELECT id FROM users WHERE email = ?', [email]);
  await q.run(
    `INSERT INTO audit_log (actor_user_id, action, target_type, target_id, created_at)
     VALUES (?, 'admin.bootstrap', 'user', ?, ?)`,
    [admin?.id || null, String(admin?.id || ''), now],
  );

  console.log(`Administrador listo: ${email}`);
  if (demoted.changes) console.log(`Se retiró el rol a ${demoted.changes} cuenta(s).`);
  console.log(`Base de datos: ${config.dbDriver === 'mysql' ? 'MySQL' : config.dataDir}`);
}

try {
  await main();
} finally {
  await resetDbForTests();
}
