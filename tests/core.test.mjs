import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etdo-test-'));
process.env.DATA_DIR = dataDir;
process.env.AUTH_DEV_SHOW_CODE = 'true';
process.env.NODE_ENV = 'test';

const { q, resetDbForTests, isUniqueError } = await import('../src/lib/db/index.js');
const { generateOtpCode, hashOtpCode, requestOtp, verifyOtp } = await import('../src/lib/otp.js');
const { findOrCreateUser, createSession, readSession, revokeSessionByToken, sessionCookieOptions } =
  await import('../src/lib/auth.js');
const { createPrice, getLatestPublished, normalizePrices } = await import('../src/lib/prices.js');
const { createListing, updateListing, listActiveListings, setListingStatus, countActiveListings, reportListing } =
  await import('../src/lib/listings.js');
const { rateLimit, clearRateLimit } = await import('../src/lib/rate-limit.js');
const { pathForLocale, alternatePath, getLangFromUrl } = await import('../src/lib/i18n.js');
const { safeRedirect } = await import('../src/lib/http.js');

test.after(async () => {
  await resetDbForTests();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

test('OTP codes have six unambiguous characters and a letter plus a digit', () => {
  for (let i = 0; i < 200; i += 1) {
    const code = generateOtpCode();
    assert.match(code, /^[A-Z2-9]{6}$/);
    assert.match(code, /[A-Z]/);
    assert.match(code, /[2-9]/);
    assert.ok(!/[01OIL]/.test(code));
  }
});

test('OTP request, verification, single use and attempt limit', async () => {
  const email = 'otp@example.com';
  const requested = await requestOtp({ email });
  assert.equal(requested.ok, true);
  assert.equal(requested.devCode.length, 6);

  const wrong = await verifyOtp({ email, code: 'ZZZZZZ' });
  assert.equal(wrong.ok, false);
  assert.equal(wrong.error, 'code_invalid');

  const verified = await verifyOtp({ email, code: requested.devCode });
  assert.equal(verified.ok, true);
  assert.equal(verified.user.email, email);

  const reused = await verifyOtp({ email, code: requested.devCode });
  assert.equal(reused.ok, false);
  assert.equal(reused.error, 'code_used');

  const second = await requestOtp({ email });
  assert.equal(second.ok, true);
  for (let i = 0; i < 5; i += 1) await verifyOtp({ email, code: 'ZZZZZZ' });
  const blocked = await verifyOtp({ email, code: second.devCode });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.error, 'too_many_attempts');
});

test('OTP hashes stay globally unique', async () => {
  const first = await requestOtp({ email: 'unique-a@example.com' });
  assert.equal(first.ok, true);
  const duplicate = hashOtpCode(generateOtpCode());
  await q.run('INSERT INTO otp_codes (email, code_hash, created_at, expires_at) VALUES (?, ?, ?, ?)', [
    'unique-b@example.com',
    duplicate,
    new Date().toISOString(),
    new Date(Date.now() + 600000).toISOString(),
  ]);
  await assert.rejects(
    () =>
      q.run('INSERT INTO otp_codes (email, code_hash, created_at, expires_at) VALUES (?, ?, ?, ?)', [
        'unique-c@example.com',
        duplicate,
        new Date().toISOString(),
        new Date(Date.now() + 600000).toISOString(),
      ]),
    (error) => isUniqueError(error),
  );
});

test('OTP email rate limit blocks the sixth request', async () => {
  const email = 'ratelimit@example.com';
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await requestOtp({ email })).ok, true);
  }
  const blocked = await requestOtp({ email });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.error, 'rate_limited');
});

test('sessions last 30 days, slide on activity and revoke cleanly', async () => {
  const user = await findOrCreateUser('session@example.com');
  const session = await createSession(user.id, { ip: '127.0.0.1', userAgent: 'test' });
  const found = await readSession(session.token);
  assert.equal(found.user.id, user.id);

  const days = (new Date(session.expiresAt).getTime() - Date.now()) / 86400000;
  assert.ok(days > 29.9 && days <= 30.1);

  const old = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  await q.run('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?', [old, session.tokenHash]);
  await readSession(session.token);
  const row = await q.get('SELECT expires_at FROM sessions WHERE token_hash = ?', [
    session.tokenHash,
  ]);
  const slidDays = (new Date(row.expires_at).getTime() - Date.now()) / 86400000;
  assert.ok(slidDays > 29.9);

  const options = sessionCookieOptions();
  assert.equal(options.httpOnly, true);
  assert.equal(options.sameSite, 'lax');

  await revokeSessionByToken(session.token);
  assert.equal(await readSession(session.token), null);
});

test('prices keep USD per gram and the USD to CUP rate separate', async () => {
  assert.deepEqual(normalizePrices({ '24': 30 }, null)['18'], 22.5);
  const price = await createPrice({
    rate: 400,
    prices: { '24': 30, '18': 22.5 },
    publishNow: true,
    note: 'test',
  });
  assert.equal(price.prices['24'], 30);
  assert.equal(price.rate, 400);
  assert.equal(price.prices['18'] * price.rate, 9000);
  const latest = await getLatestPublished();
  assert.equal(latest.id, price.id);
});

test('listings enforce the 3 active limit and pause frees a slot', async () => {
  const user = await findOrCreateUser('listings@example.com');
  const input = {
    kind: 'vendo',
    kilates: 18,
    grams: 5,
    price: 25000,
    province: 'La Habana',
    whatsapp: '+53 5 123 4567',
    note: 'test',
  };
  const created = [];
  for (let i = 0; i < 3; i += 1) {
    const result = await createListing(user.id, input);
    assert.equal(result.ok, true);
    created.push(result.listing);
  }
  assert.equal((await createListing(user.id, input)).error, 'limit_reached');
  assert.equal(await countActiveListings(user.id), 3);
  assert.equal((await listActiveListings()).length, 3);

  const edited = await updateListing(user.id, created[1].id, {
    ...input,
    grams: 9,
    currency: 'USD',
  });
  assert.equal(edited.ok, true);
  assert.equal(edited.listing.grams, 9);
  assert.equal(edited.listing.currency, 'USD');

  const paused = await setListingStatus(user.id, created[0].id, 'paused');
  assert.equal(paused.ok, true);
  assert.equal(await countActiveListings(user.id), 2);
  assert.equal((await createListing(user.id, input)).ok, true);
});

test('deleted listings cannot be revived and reports are deduplicated', async () => {
  const owner = await findOrCreateUser('owner@example.com');
  const reporter = await findOrCreateUser('reporter@example.com');
  const input = {
    kind: 'vendo',
    kilates: 18,
    grams: 4,
    price: 20000,
    province: 'La Habana',
    whatsapp: '+53 5 765 4321',
  };
  const created = await createListing(owner.id, input);
  assert.equal(created.ok, true);

  assert.equal((await setListingStatus(owner.id, created.listing.id, 'deleted')).ok, true);
  const revived = await setListingStatus(owner.id, created.listing.id, 'active');
  assert.equal(revived.ok, false);
  assert.equal(revived.error, 'not_editable');

  const own = await reportListing(owner.id, created.listing.id, 'spam');
  assert.equal(own.ok, false);
  assert.equal(own.error, 'own_listing');

  assert.equal((await reportListing(reporter.id, created.listing.id, 'spam')).status, 201);
  const duplicate = await reportListing(reporter.id, created.listing.id, 'wrong');
  assert.equal(duplicate.ok, true);
  assert.equal(duplicate.status, 200);
  const reports = await q.all('SELECT id FROM reports WHERE listing_id = ?', [created.listing.id]);
  assert.equal(reports.length, 1);
});

test('rate limits use a fixed window', async () => {
  await clearRateLimit('test:window');
  assert.equal((await rateLimit('test:window', 2, 60)).allowed, true);
  assert.equal((await rateLimit('test:window', 2, 60)).allowed, true);
  const blocked = await rateLimit('test:window', 2, 60);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfter > 0);
});

test('locale paths stay slash-free and map blog counterparts', () => {
  assert.equal(pathForLocale('en', '/'), '/en');
  assert.equal(pathForLocale('es', '/en'), '/');
  assert.equal(pathForLocale('en', '/mercado'), '/en/mercado');
  assert.equal(alternatePath('es', '/privacidad'), '/en/privacidad');
  assert.equal(alternatePath('en', '/en/privacidad'), '/privacidad');
  assert.equal(getLangFromUrl('/en/blog/x'), 'en');
  assert.equal(getLangFromUrl('/blog/x'), 'es');
});

test('redirects stay on the same origin', () => {
  assert.equal(safeRedirect('/mercado'), '/mercado');
  assert.equal(safeRedirect('/en?x=1#y'), '/en?x=1#y');
  assert.equal(safeRedirect('//evil.com'), '/');
  assert.equal(safeRedirect('/\\evil.com'), '/');
  assert.equal(safeRedirect('https://evil.com'), '/');
  assert.equal(safeRedirect('mercado'), '/');
});
