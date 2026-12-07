// Configuración central. Lee variables de entorno una sola vez.
// En producción las variables obligatorias se validan de forma perezosa para
// que el build no falle por secretos que solo hacen falta en tiempo de ejecución.

const env = typeof process !== 'undefined' ? process.env : {};

// Solo miramos process.env en tiempo de ejecución. No usamos import.meta.env:
// Astro lo sustituye durante el build por una copia completa de .env y eso
// incrustaría contraseñas y secretos dentro de dist/. En producción app.js fija
// NODE_ENV=production antes de cargar el servidor.
export const isProd = env.NODE_ENV === 'production';

function bool(value, fallback = false) {
  if (value == null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function num(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export const config = {
  siteUrl: (env.SITE_URL || 'https://eltoquedeoro.com').replace(/\/$/, ''),
  isProd,
  dataDir: env.DATA_DIR || './data',
  dbDriver: env.DB_DRIVER === 'mysql' ? 'mysql' : 'sqlite',

  mysql: {
    host: env.DB_HOST || 'localhost',
    port: num(env.DB_PORT, 3306),
    database: env.DB_NAME || '',
    user: env.DB_USER || '',
    password: env.DB_PASS || '',
    ssl: bool(env.DB_SSL, false),
    connectionLimit: num(env.DB_POOL_SIZE, 10),
  },

  sessionSecret: env.SESSION_SECRET || (isProd ? '' : 'dev-only-session-secret-change-me'),
  otpPepper: env.OTP_PEPPER || (isProd ? '' : 'dev-only-otp-pepper-change-me'),

  authDevShowCode: !isProd && bool(env.AUTH_DEV_SHOW_CODE, false),

  session: {
    cookieName: 'etdo_session',
    // 30 días de inactividad; el requisito mínimo es 7.
    days: num(env.SESSION_DAYS, 30),
    slideAfterMinutes: 60,
  },

  password: {
    minLength: num(env.PASSWORD_MIN_LENGTH, 10),
    maxLength: 128,
  },

  auth: {
    // Intentos de contraseña por correo y por IP dentro de la ventana.
    loginWindowMinutes: num(env.LOGIN_WINDOW_MINUTES, 15),
    maxLoginPerEmail: num(env.LOGIN_MAX_PER_EMAIL, 8),
    maxLoginPerIp: num(env.LOGIN_MAX_PER_IP, 30),
    maxRegisterPerIp: num(env.REGISTER_MAX_PER_IP, 5),
  },

  otp: {
    length: 6,
    ttlMinutes: num(env.OTP_TTL_MINUTES, 10),
    maxAttempts: 5,
    maxPerEmailPerHour: num(env.OTP_MAX_PER_EMAIL_HOUR, 5),
    maxPerIpPerHour: num(env.OTP_MAX_PER_IP_HOUR, 20),
  },

  contactEmail: env.CONTACT_EMAIL || 'hola@eltoquedeoro.com',

  smtp: {
    host: env.SMTP_HOST || '',
    port: num(env.SMTP_PORT, 465),
    secure: bool(env.SMTP_SECURE, true),
    user: env.SMTP_USER || '',
    pass: env.SMTP_PASS || '',
    from: env.SMTP_FROM || 'El Toque de Oro <avisos@eltoquedeoro.com>',
  },

  vapid: {
    publicKey: env.VAPID_PUBLIC_KEY || '',
    privateKey: env.VAPID_PRIVATE_KEY || '',
    subject: env.VAPID_SUBJECT || 'mailto:avisos@eltoquedeoro.com',
  },

  cronSecret: env.CRON_SECRET || '',
};

export function assertServerSecrets() {
  if (!config.isProd) return;
  const missing = [];
  if (!config.sessionSecret) missing.push('SESSION_SECRET');
  if (!config.otpPepper) missing.push('OTP_PEPPER');
  if (config.dbDriver === 'mysql') {
    if (!config.mysql.database) missing.push('DB_NAME');
    if (!config.mysql.user) missing.push('DB_USER');
    if (!config.mysql.password) missing.push('DB_PASS');
  }
  if (missing.length) {
    throw new Error(`Faltan variables de entorno obligatorias: ${missing.join(', ')}`);
  }
}
