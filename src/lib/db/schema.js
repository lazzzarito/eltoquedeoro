// Esquema base. La versión canónica vive aquí para que también pueda usarse
// desde scripts Node y pruebas sin depender de Vite.
export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT,
  whatsapp      TEXT,
  photo_url     TEXT,
  province      TEXT,
  password_hash TEXT,
  email_verified_at TEXT,
  password_updated_at TEXT,
  verified      INTEGER NOT NULL DEFAULT 0,
  verified_at   TEXT,
  verified_until TEXT,
  account_category TEXT,
  directory_opt_in INTEGER NOT NULL DEFAULT 0,
  directory_bio TEXT,
  directory_hidden INTEGER NOT NULL DEFAULT 0,
  directory_since TEXT,
  role          TEXT NOT NULL DEFAULT 'user',
  status        TEXT NOT NULL DEFAULT 'active',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  last_login_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL UNIQUE,
  created_at   TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  expires_at   TEXT NOT NULL,
  revoked_at   TEXT,
  ip           TEXT,
  user_agent   TEXT
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Los códigos OTP nunca se repiten: code_hash es UNIQUE y las filas no se borran.
CREATE TABLE IF NOT EXISTS otp_codes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL,
  code_hash   TEXT NOT NULL UNIQUE,
  purpose     TEXT NOT NULL DEFAULT 'login',
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  consumed_at TEXT,
  attempts    INTEGER NOT NULL DEFAULT 0,
  ip          TEXT,
  user_agent  TEXT
);

CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email, created_at);

CREATE TABLE IF NOT EXISTS prices (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  effective_at  TEXT NOT NULL,
  rate          REAL NOT NULL,
  prices_json   TEXT NOT NULL,
  note          TEXT,
  status        TEXT NOT NULL DEFAULT 'draft',
  scheduled_for TEXT,
  published_at  TEXT,
  created_by    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_prices_status ON prices(status, effective_at);
CREATE INDEX IF NOT EXISTS idx_prices_effective ON prices(effective_at);

CREATE TABLE IF NOT EXISTS listings (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,
  kilates    INTEGER NOT NULL,
  grams      REAL NOT NULL,
  price      REAL NOT NULL,
  currency   TEXT NOT NULL DEFAULT 'CUP',
  province   TEXT NOT NULL,
  whatsapp   TEXT NOT NULL,
  note       TEXT,
  status     TEXT NOT NULL DEFAULT 'active',
  featured   INTEGER NOT NULL DEFAULT 0,
  views      INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status, created_at);
CREATE INDEX IF NOT EXISTS idx_listings_user ON listings(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_province ON listings(province);

CREATE TABLE IF NOT EXISTS reports (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id       INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reporter_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reason           TEXT NOT NULL,
  note             TEXT,
  status           TEXT NOT NULL DEFAULT 'open',
  created_at       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at);

CREATE TABLE IF NOT EXISTS notification_prefs (
  user_id          INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email_mode       TEXT NOT NULL DEFAULT 'off',
  push_mode        TEXT NOT NULL DEFAULT 'off',
  last_notified_at TEXT,
  updated_at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint     TEXT NOT NULL UNIQUE,
  p256dh       TEXT NOT NULL,
  auth         TEXT NOT NULL,
  user_agent   TEXT,
  created_at   TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_user ON push_subscriptions(user_id);

-- Cola única para correo y notificaciones push.
CREATE TABLE IF NOT EXISTS jobs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  kind       TEXT NOT NULL,
  payload    TEXT NOT NULL,
  run_at     TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending',
  attempts   INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_jobs_due ON jobs(status, run_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  key          TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS audit_log (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action        TEXT NOT NULL,
  target_type   TEXT,
  target_id     TEXT,
  meta          TEXT,
  ip            TEXT,
  created_at    TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at);

CREATE TABLE IF NOT EXISTS posts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT NOT NULL UNIQUE,
  lang         TEXT NOT NULL DEFAULT 'es',
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  body         TEXT NOT NULL,
  html         TEXT NOT NULL,
  images_json  TEXT NOT NULL DEFAULT '[]',
  tags_json    TEXT NOT NULL DEFAULT '[]',
  author       TEXT NOT NULL DEFAULT 'El Toque de Oro',
  status       TEXT NOT NULL DEFAULT 'published',
  published_at TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_posts_lang ON posts(lang, status, published_at);

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

// Equivalente para MySQL/MariaDB. Las fechas se guardan como texto ISO para
// mantener el mismo comportamiento y las mismas comparaciones que SQLite.
export const SCHEMA_MYSQL_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email         VARCHAR(254) NOT NULL,
  name          VARCHAR(80),
  whatsapp      VARCHAR(32),
  photo_url     VARCHAR(500),
  province      VARCHAR(80),
  password_hash VARCHAR(255),
  email_verified_at VARCHAR(32),
  password_updated_at VARCHAR(32),
  verified      TINYINT(1) NOT NULL DEFAULT 0,
  verified_at   VARCHAR(32),
  verified_until VARCHAR(32),
  account_category VARCHAR(32),
  directory_opt_in TINYINT(1) NOT NULL DEFAULT 0,
  directory_bio VARCHAR(400),
  directory_hidden TINYINT(1) NOT NULL DEFAULT 0,
  directory_since VARCHAR(32),
  role          VARCHAR(16) NOT NULL DEFAULT 'user',
  status        VARCHAR(16) NOT NULL DEFAULT 'active',
  created_at    VARCHAR(32) NOT NULL,
  updated_at    VARCHAR(32) NOT NULL,
  last_login_at VARCHAR(32),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role),
  KEY idx_users_verified (verified)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      INT UNSIGNED NOT NULL,
  token_hash   VARCHAR(64) NOT NULL,
  created_at   VARCHAR(32) NOT NULL,
  last_seen_at VARCHAR(32) NOT NULL,
  expires_at   VARCHAR(32) NOT NULL,
  revoked_at   VARCHAR(32),
  ip           VARCHAR(64),
  user_agent   VARCHAR(300),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sessions_token (token_hash),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS otp_codes (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email       VARCHAR(254) NOT NULL,
  code_hash   VARCHAR(64) NOT NULL,
  purpose     VARCHAR(24) NOT NULL DEFAULT 'login',
  created_at  VARCHAR(32) NOT NULL,
  expires_at  VARCHAR(32) NOT NULL,
  consumed_at VARCHAR(32),
  attempts    INT NOT NULL DEFAULT 0,
  ip          VARCHAR(64),
  user_agent  VARCHAR(300),
  PRIMARY KEY (id),
  UNIQUE KEY uq_otp_code_hash (code_hash),
  KEY idx_otp_email (email, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prices (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  effective_at  VARCHAR(32) NOT NULL,
  rate          DOUBLE NOT NULL,
  prices_json   LONGTEXT NOT NULL,
  note          VARCHAR(500),
  status        VARCHAR(16) NOT NULL DEFAULT 'draft',
  scheduled_for VARCHAR(32),
  published_at  VARCHAR(32),
  created_by    INT UNSIGNED,
  created_at    VARCHAR(32) NOT NULL,
  updated_at    VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_prices_status (status, effective_at),
  KEY idx_prices_effective (effective_at),
  CONSTRAINT fk_prices_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS listings (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  kind       VARCHAR(8) NOT NULL,
  kilates    INT NOT NULL,
  grams      DOUBLE NOT NULL,
  price      DOUBLE NOT NULL,
  currency   VARCHAR(3) NOT NULL DEFAULT 'CUP',
  province   VARCHAR(80) NOT NULL,
  whatsapp   VARCHAR(32) NOT NULL,
  note       VARCHAR(280),
  status     VARCHAR(16) NOT NULL DEFAULT 'active',
  featured   TINYINT(1) NOT NULL DEFAULT 0,
  views      INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  expires_at VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_listings_status (status, created_at),
  KEY idx_listings_user (user_id),
  KEY idx_listings_province (province),
  CONSTRAINT fk_listings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reports (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  listing_id       INT UNSIGNED NOT NULL,
  reporter_user_id INT UNSIGNED,
  reason           VARCHAR(16) NOT NULL,
  note             VARCHAR(500),
  status           VARCHAR(16) NOT NULL DEFAULT 'open',
  created_at       VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_reports_status (status, created_at),
  CONSTRAINT fk_reports_listing FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_reports_user FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_prefs (
  user_id          INT UNSIGNED NOT NULL,
  email_mode       VARCHAR(16) NOT NULL DEFAULT 'off',
  push_mode        VARCHAR(16) NOT NULL DEFAULT 'off',
  last_notified_at VARCHAR(32),
  updated_at       VARCHAR(32) NOT NULL,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_notification_prefs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      INT UNSIGNED NOT NULL,
  endpoint     VARCHAR(500) NOT NULL,
  p256dh       VARCHAR(255) NOT NULL,
  auth         VARCHAR(255) NOT NULL,
  user_agent   VARCHAR(300),
  created_at   VARCHAR(32) NOT NULL,
  last_seen_at VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_push_endpoint (endpoint),
  KEY idx_push_user (user_id),
  CONSTRAINT fk_push_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jobs (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kind       VARCHAR(16) NOT NULL,
  payload    LONGTEXT NOT NULL,
  run_at     VARCHAR(32) NOT NULL,
  status     VARCHAR(16) NOT NULL DEFAULT 'pending',
  attempts   INT NOT NULL DEFAULT 0,
  last_error VARCHAR(500),
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_jobs_due (status, run_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rate_limits (
  \`key\`        VARCHAR(191) NOT NULL,
  window_start VARCHAR(32) NOT NULL,
  count        INT NOT NULL DEFAULT 0,
  PRIMARY KEY (\`key\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_log (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_user_id INT UNSIGNED,
  action        VARCHAR(64) NOT NULL,
  target_type   VARCHAR(32),
  target_id     VARCHAR(64),
  meta          LONGTEXT,
  ip            VARCHAR(64),
  created_at    VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_audit_created (created_at),
  CONSTRAINT fk_audit_user FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(191) NOT NULL,
  lang         VARCHAR(8) NOT NULL DEFAULT 'es',
  title        VARCHAR(200) NOT NULL,
  description  VARCHAR(500) NOT NULL,
  body         LONGTEXT NOT NULL,
  html         LONGTEXT NOT NULL,
  images_json  LONGTEXT NOT NULL,
  tags_json    LONGTEXT NOT NULL,
  author       VARCHAR(80) NOT NULL DEFAULT 'El Toque de Oro',
  status       VARCHAR(16) NOT NULL DEFAULT 'published',
  published_at VARCHAR(32) NOT NULL,
  created_at   VARCHAR(32) NOT NULL,
  updated_at   VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_posts_slug (slug),
  KEY idx_posts_lang (lang, status, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  \`key\`        VARCHAR(191) NOT NULL,
  value      LONGTEXT NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  PRIMARY KEY (\`key\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;
