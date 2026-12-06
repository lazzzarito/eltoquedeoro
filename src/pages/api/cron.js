import { publishDuePrices, getLatestPublished } from '../../lib/prices.js';
import { expireListings } from '../../lib/listings.js';
import { getIntlGold } from '../../lib/intl-gold.js';
import { processJobs } from '../../lib/mail.js';
import { sendDailyDigest } from '../../lib/notifications.js';
import { havanaParts } from '../../lib/time.js';
import { config, isProd } from '../../lib/config.js';
import { safeEqual } from '../../lib/crypto.js';
import { json, fail } from '../../lib/http.js';

export const prerender = false;

async function run(request, url) {
  if (isProd) {
    const provided = request.headers.get('x-cron-secret') || url.searchParams.get('secret') || '';
    if (!config.cronSecret || !safeEqual(provided, config.cronSecret)) {
      return fail(401, 'unauthorized');
    }
  }

  const task = url.searchParams.get('task') || 'all';
  const result = {};

  if (task === 'all' || task === 'prices') {
    result.published = await publishDuePrices();
  }
  if (task === 'all' || task === 'listings') {
    result.expiredListings = await expireListings();
  }
  if (task === 'all' || task === 'mail') {
    result.jobs = await processJobs(25);
  }
  if (task === 'all' || task === 'intl') {
    const intl = await getIntlGold();
    result.intl = intl
      ? { price: intl.price, updatedAt: intl.updatedAt, stale: intl.stale }
      : null;
  }
  if (task === 'digest') {
    result.digest = await sendDailyDigest(await getLatestPublished());
  }
  if (task === 'all') {
    const hour = havanaParts().hour;
    if (hour === 9) result.digest = await sendDailyDigest(await getLatestPublished());
  }

  return json({ ok: true, task, result, at: new Date().toISOString() });
}

export async function GET({ request, url }) {
  return run(request, url);
}

export async function POST({ request, url }) {
  return run(request, url);
}
