import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA_MYSQL_SQL, SCHEMA_SQL } from './schema.js';
import { config } from '../config.js';

let state = null;
let initPromise = null;

// Correcciones editoriales sobre entradas ya publicadas en la base de datos.
// Son idempotentes: el WHERE exige que siga presente el texto antiguo, así que
// en una base recién sembrada (con el texto correcto) no cambian nada.
const CONTENT_FIXES = [
  {
    slug: 'understanding-carat-gold',
    guard: 'Carat, when written with a c',
    replacements: [
      ['Understanding carats without the jargon', 'Understanding karats without the jargon'],
      [
        'Carat, when written with a c, measures gold purity. 24K is 99.9% gold. 18K is 75%. 14K is around 58%.',
        'Karat, usually written with a k, measures the purity of gold. The scale is divided into 24 parts: 24K is 99.9% gold, 18K is 75%, and 14K is around 58%.',
      ],
      ['Lower carats are harder', 'Lower karats are harder'],
      [
        'Do not confuse carat with the unit used for gemstones. A one-carat diamond has nothing to do with an 18-carat gold ring.',
        'Do not confuse karat, which measures gold purity, with carat, the unit used for gemstones. A one-carat diamond has nothing to do with an 18-karat gold ring.',
      ],
    ],
  },
];

function contentFixStatement(fix) {
  const columns = ['title', 'description', 'body', 'html'];
  const sql = `UPDATE posts SET ${columns
    .map((column) => {
      const expression = fix.replacements.reduce(
        (expr, _pair) => `REPLACE(${expr}, ?, ?)`,
        column,
      );
      return `${column} = ${expression}`;
    })
    .join(', ')} WHERE slug = ? AND body LIKE ?`;
  const params = [];
  for (const _column of columns) {
    for (const [from, to] of fix.replacements) params.push(from, to);
  }
  params.push(fix.slug, `%${fix.guard}%`);
  return { sql, params };
}

function resolveDbPath() {
  const dir = path.resolve(config.dataDir);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'etdo.sqlite');
}

async function runSqliteMigrations(db) {
  const columns = db
    .prepare('PRAGMA table_info(listings)')
    .all()
    .map((column) => column.name);
  if (!columns.includes('featured')) {
    db.exec('ALTER TABLE listings ADD COLUMN featured INTEGER NOT NULL DEFAULT 0');
  }
  if (!columns.includes('currency')) {
    db.exec("ALTER TABLE listings ADD COLUMN currency TEXT NOT NULL DEFAULT 'CUP'");
  }

  const userColumns = new Set(
    db
      .prepare('PRAGMA table_info(users)')
      .all()
      .map((column) => column.name),
  );
  const hadEmailVerified = userColumns.has('email_verified_at');
  const userMigrations = [
    ['province', 'TEXT'],
    ['password_hash', 'TEXT'],
    ['email_verified_at', 'TEXT'],
    ['password_updated_at', 'TEXT'],
    ['verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['verified_at', 'TEXT'],
    ['verified_until', 'TEXT'],
    ['account_category', 'TEXT'],
    ['directory_opt_in', 'INTEGER NOT NULL DEFAULT 0'],
    ['directory_bio', 'TEXT'],
    ['directory_hidden', 'INTEGER NOT NULL DEFAULT 0'],
    ['directory_since', 'TEXT'],
  ];
  for (const [name, type] of userMigrations) {
    if (!userColumns.has(name)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
    }
  }
  // Las cuentas anteriores entraban con un código de correo, así que ya estaban
  // verificadas. Solo se rellena al añadir la columna, nunca a cuentas nuevas.
  if (!hadEmailVerified) {
    db.exec('UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL');
  }
  // El índice depende de una columna que puede faltar en bases antiguas, así
  // que se crea después de las migraciones.
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_verified ON users(verified)');
  db.exec(
    'CREATE INDEX IF NOT EXISTS idx_users_directory ON users(directory_opt_in, verified, directory_hidden)',
  );

  // Un único administrador en toda la base. El índice parcial impide que una
  // segunda cuenta pueda quedar con rol 'admin' aunque se intente por SQL.
  // Si una base antigua ya tuviera más de uno, el alta de administrador lo
  // corrige; aquí no se bloquea el arranque por eso.
  try {
    db.exec(
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_single_admin ON users(role) WHERE role = 'admin'",
    );
  } catch {
    /* base antigua con más de un administrador */
  }

  for (const fix of CONTENT_FIXES) {
    const { sql, params } = contentFixStatement(fix);
    db.prepare(sql).run(...params);
  }
}

async function runMysqlMigrations(pool) {
  const [rows] = await pool.query(
    `SELECT COLUMN_NAME AS name
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'listings'`,
  );
  const columns = new Set(rows.map((row) => row.name));
  if (!columns.has('featured')) {
    await pool.query('ALTER TABLE listings ADD COLUMN featured TINYINT(1) NOT NULL DEFAULT 0');
  }
  if (!columns.has('currency')) {
    await pool.query("ALTER TABLE listings ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT 'CUP'");
  }

  const [userRows] = await pool.query(
    `SELECT COLUMN_NAME AS name
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`,
  );
  const userColumns = new Set(userRows.map((row) => row.name));
  const hadEmailVerified = userColumns.has('email_verified_at');
  const userMigrations = [
    ['province', 'VARCHAR(80)'],
    ['password_hash', 'VARCHAR(255)'],
    ['email_verified_at', 'VARCHAR(32)'],
    ['password_updated_at', 'VARCHAR(32)'],
    ['verified', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['verified_at', 'VARCHAR(32)'],
    ['verified_until', 'VARCHAR(32)'],
    ['account_category', 'VARCHAR(32)'],
    ['directory_opt_in', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['directory_bio', 'VARCHAR(400)'],
    ['directory_hidden', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['directory_since', 'VARCHAR(32)'],
  ];
  for (const [name, type] of userMigrations) {
    if (!userColumns.has(name)) {
      await pool.query(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
    }
  }
  if (!hadEmailVerified) {
    await pool.query(
      'UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL',
    );
  }
  const [directoryIndex] = await pool.query(
    "SHOW INDEX FROM users WHERE Key_name = 'idx_users_directory'",
  );
  if (!directoryIndex.length) {
    await pool.query(
      'CREATE INDEX idx_users_directory ON users(directory_opt_in, verified, directory_hidden)',
    );
  }

  for (const fix of CONTENT_FIXES) {
    const { sql, params } = contentFixStatement(fix);
    await pool.query(sql, params);
  }
}

async function initDb() {
  if (config.dbDriver === 'mysql') {
    const mysql = await import('mysql2/promise');
    const pool = mysql.createPool({
      host: config.mysql.host,
      port: config.mysql.port,
      database: config.mysql.database,
      user: config.mysql.user,
      password: config.mysql.password,
      waitForConnections: true,
      connectionLimit: config.mysql.connectionLimit,
      queueLimit: 0,
      charset: 'utf8mb4',
      ...(config.mysql.ssl ? { ssl: { rejectUnauthorized: true } } : {}),
    });

    for (const statement of SCHEMA_MYSQL_SQL.split(';')
      .map((part) => part.trim())
      .filter(Boolean)) {
      await pool.query(statement);
    }
    await runMysqlMigrations(pool);
    return { driver: 'mysql', pool };
  }

  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(resolveDbPath());
  db.exec(SCHEMA_SQL);
  await runSqliteMigrations(db);
  return { driver: 'sqlite', db };
}

export async function getDb() {
  if (!initPromise) initPromise = initDb();
  return initPromise;
}

function sqliteRun(result) {
  return {
    changes: Number(result.changes ?? 0),
    lastInsertRowid: Number(result.lastInsertRowid ?? 0),
  };
}

/** Consultas con parámetros posicionales y resultado uniforme entre drivers. */
export const q = {
  async all(sql, params = []) {
    const db = await getDb();
    if (db.driver === 'sqlite') {
      return db.db.prepare(sql).all(...params);
    }
    const [rows] = await db.pool.query(sql, params);
    return rows;
  },

  async get(sql, params = []) {
    const db = await getDb();
    if (db.driver === 'sqlite') {
      return db.db.prepare(sql).get(...params) ?? null;
    }
    const [rows] = await db.pool.query(sql, params);
    return rows[0] ?? null;
  },

  async run(sql, params = []) {
    const db = await getDb();
    if (db.driver === 'sqlite') {
      return sqliteRun(db.db.prepare(sql).run(...params));
    }
    const [result] = await db.pool.query(sql, params);
    return {
      changes: Number(result.affectedRows ?? 0),
      lastInsertRowid: Number(result.insertId ?? 0),
    };
  },

  async exec(sql) {
    const db = await getDb();
    if (db.driver === 'sqlite') {
      db.db.exec(sql);
      return;
    }
    for (const statement of sql
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)) {
      await db.pool.query(statement);
    }
  },
};

export async function resetDbForTests() {
  if (state || initPromise) {
    const db = state || (await initPromise);
    if (db?.driver === 'sqlite') {
      try {
        db.db.close();
      } catch {
        /* ignore */
      }
    } else if (db?.driver === 'mysql') {
      try {
        await db.pool.end();
      } catch {
        /* ignore */
      }
    }
  }
  state = null;
  initPromise = null;
}

export function isUniqueError(error) {
  return (
    error?.code === 'ER_DUP_ENTRY' ||
    error?.errno === 1062 ||
    /UNIQUE constraint failed|Duplicate entry/i.test(String(error?.message || ''))
  );
}
