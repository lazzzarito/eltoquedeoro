// Utilidades de fecha. Todo se guarda en UTC ISO; La Habana se calcula aparte.

export const HAVANA_TZ = 'America/Havana';

export function nowIso() {
  return new Date().toISOString();
}

export function isoIn(ms) {
  return new Date(ms).toISOString();
}

export function addMinutes(iso, minutes) {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
}

export function addDays(iso, days) {
  return new Date(new Date(iso).getTime() + days * 86400000).toISOString();
}

export function minutesBetween(a, b) {
  return Math.abs(new Date(b).getTime() - new Date(a).getTime()) / 60000;
}

export function isPast(iso) {
  return new Date(iso).getTime() <= Date.now();
}

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: HAVANA_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

/** Partes de fecha/hora de pared en La Habana. */
export function havanaParts(date = new Date()) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: parts.hour === '24' ? 0 : Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** Texto de pared de La Habana: YYYY-MM-DD HH:mm:ss */
export function havanaWallClock(date = new Date()) {
  const p = havanaParts(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
}

/** Texto legible en español/inglés con hora de La Habana. */
export function formatHavana(date, lang = 'es') {
  if (!date) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-CU', {
    timeZone: HAVANA_TZ,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function formatHavanaDay(date, lang = 'es') {
  if (!date) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-CU', {
    timeZone: HAVANA_TZ,
    dateStyle: 'medium',
  }).format(new Date(date));
}

/** Formatea un texto de pared de La Habana ("YYYY-MM-DD HH:mm:ss"). */
export function formatHavanaWall(text, lang = 'es') {
  const ms = havanaWallClockToMs(text);
  if (!ms) return '—';
  return formatHavana(new Date(ms).toISOString(), lang);
}

/** Convierte "YYYY-MM-DD HH:mm[:ss]" (hora de pared de La Habana) a ms UTC. */
export function havanaWallClockToMs(text) {
  if (!text) return null;
  const m = String(text).match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/,
  );
  if (!m) {
    const parsed = Date.parse(text);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const [, y, mo, d, h, mi, s = '0'] = m;
  // Desfase de La Habana para esa fecha concreta (CST/CDT).
  const guess = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  const offset = havanaOffsetMinutes(new Date(guess));
  return guess - offset * 60000;
}

function havanaOffsetMinutes(date) {
  const p = havanaParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return (asUtc - date.getTime()) / 60000;
}

export function todayHavanaDate() {
  const p = havanaParts();
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}
