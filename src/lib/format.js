import { KARATS } from './constants.js';

export const KARAT_COLORS = {
  8: '#f472b6',
  9: '#a78bfa',
  10: '#f97316',
  12: '#14b8a6',
  14: '#4ea8de',
  18: '#2ecc71',
  22: '#e6b63a',
  24: '#ff8f3f',
};

const nfCache = new Map();

function nf(lang, options) {
  const key = `${lang}:${JSON.stringify(options)}`;
  if (!nfCache.has(key)) {
    nfCache.set(
      key,
      new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'es-CU', options),
    );
  }
  return nfCache.get(key);
}

export function formatUsd(value, lang = 'es') {
  if (!Number.isFinite(Number(value))) return '—';
  return nf(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value));
}

export function formatCup(value, lang = 'es') {
  if (!Number.isFinite(Number(value))) return '—';
  return nf(lang, { maximumFractionDigits: 0 }).format(Number(value));
}

export function formatPct(value, lang = 'es') {
  if (!Number.isFinite(Number(value))) return '—';
  const sign = Number(value) > 0 ? '+' : '';
  return `${sign}${nf(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))}%`;
}

export function priceRows(price, lang = 'es') {
  if (!price) {
    return KARATS.map((karat) => ({
      karat,
      usd: null,
      cup: null,
      color: KARAT_COLORS[karat],
    }));
  }
  return KARATS.map((karat) => {
    const usd = Number(price.prices?.[String(karat)] ?? 0) || null;
    return {
      karat,
      usd,
      cup: usd && price.rate ? usd * Number(price.rate) : null,
      color: KARAT_COLORS[karat],
    };
  });
}

export function timeAgo(iso, lang = 'es') {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return '—';
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : 'es', { numeric: 'auto' });
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
  return rtf.format(-Math.round(hours / 24), 'day');
}

export function formatDateLong(date, lang = 'es') {
  if (!date) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-CU', {
    dateStyle: 'long',
    timeZone: 'America/Havana',
  }).format(new Date(date));
}
