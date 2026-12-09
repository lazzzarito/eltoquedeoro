import nodemailer from 'nodemailer';
import { q } from './db/index.js';
import { config, isProd } from './config.js';
import { addMinutes, nowIso } from './time.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!config.smtp.host) return null;
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: config.smtp.user
      ? { user: config.smtp.user, pass: config.smtp.pass }
      : undefined,
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  return transporter;
}

export async function queueJob(kind, payload, runAt = nowIso()) {
  const now = nowIso();
  const { lastInsertRowid } = await q.run(
    `INSERT INTO jobs (kind, payload, run_at, status, created_at, updated_at)
     VALUES (?, ?, ?, 'pending', ?, ?)`,
    [kind, JSON.stringify(payload), runAt, now, now],
  );
  return lastInsertRowid;
}

export async function queueMail({ to, subject, text, html, replyTo, runAt }) {
  return queueJob(
    'email',
    { to, subject, text, html, replyTo: replyTo || null },
    runAt || nowIso(),
  );
}

const OTP_COPY = {
  es: {
    subject: (code) => `${code} es tu código de El Toque de Oro`,
    greeting: 'Tu código para entrar',
    intro: 'Usa este código para iniciar sesión. Caduca en 10 minutos y solo se puede usar una vez.',
    ignore: 'Si no pediste este código, puedes ignorar este mensaje. Nadie puede entrar sin él.',
    codeLabel: 'Código de acceso',
  },
  en: {
    subject: (code) => `${code} is your El Toque de Oro code`,
    greeting: 'Your sign-in code',
    intro: 'Use this code to sign in. It expires in 10 minutes and can only be used once.',
    ignore: 'If you did not request this code, ignore this message. Nobody can sign in without it.',
    codeLabel: 'Access code',
  },
};

const OTP_PURPOSE_COPY = {
  es: {
    register: {
      greeting: 'Confirma tu correo',
      intro:
        'Usa este código para activar tu cuenta. Caduca en 10 minutos y solo se puede usar una vez.',
      ignore:
        'Si no creaste una cuenta, ignora este mensaje: sin el código no se activa nada.',
    },
    reset: {
      greeting: 'Cambia tu contraseña',
      intro:
        'Usa este código para establecer una contraseña nueva. Caduca en 10 minutos y solo se puede usar una vez.',
      ignore:
        'Si no pediste el cambio, ignora este mensaje. Tu contraseña actual sigue funcionando.',
    },
  },
  en: {
    register: {
      greeting: 'Confirm your email',
      intro:
        'Use this code to activate your account. It expires in 10 minutes and can only be used once.',
      ignore: 'If you did not create an account, ignore this message: nothing activates without the code.',
    },
    reset: {
      greeting: 'Change your password',
      intro:
        'Use this code to set a new password. It expires in 10 minutes and can only be used once.',
      ignore: 'If you did not request the change, ignore this message. Your current password still works.',
    },
  },
};

export function otpEmailPayload({ to, code, lang = 'es', purpose = 'login' }) {
  const copy = OTP_COPY[lang] || OTP_COPY.es;
  const purposeCopy = OTP_PURPOSE_COPY[lang]?.[purpose] || OTP_PURPOSE_COPY.es[purpose];
  const greeting = purposeCopy?.greeting || copy.greeting;
  const intro = purposeCopy?.intro || copy.intro;
  const ignore = purposeCopy?.ignore || copy.ignore;
  const subject = copy.subject(code);
  const text = `${greeting}\n\n${intro}\n\n${copy.codeLabel}: ${code}\n\n${ignore}\n\nEl Toque de Oro · eltoquedeoro.com`;
  const html = `<!doctype html>
<html lang="${lang}"><body style="margin:0;background:#0d0d10;padding:32px 16px;font-family:Manrope,Arial,sans-serif;color:#ededf0">
  <div style="max-width:480px;margin:0 auto;background:#16161a;border:1px solid #2c2c34;border-radius:18px;padding:32px">
    <p style="margin:0 0 8px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#e6b63a">El Toque de Oro</p>
    <h1 style="margin:0 0 20px;font-size:22px;line-height:1.3">${greeting}</h1>
    <p style="margin:0 0 20px;color:#b8b8c2;line-height:1.6">${intro}</p>
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#8b8b96">${copy.codeLabel}</p>
    <div style="font-family:ui-monospace,Consolas,monospace;font-size:34px;letter-spacing:.22em;font-weight:700;color:#e6b63a;background:#0d0d10;border:1px solid #35353d;border-radius:12px;padding:16px 20px;text-align:center">${code}</div>
    <p style="margin:20px 0 0;color:#8b8b96;font-size:13px;line-height:1.6">${ignore}</p>
  </div>
</body></html>`;
  return { to, subject, text, html };
}

export async function queueOtpMail({ to, code, lang, purpose = 'login' }) {
  return queueMail(otpEmailPayload({ to, code, lang, purpose }));
}

/**
 * Entrega el código de acceso de inmediato. Si el SMTP falla, deja el envío en
 * la cola para reintentarlo cuando se procesen los trabajos pendientes.
 * Así el inicio de sesión no depende de que exista un cron activo.
 */
export async function sendOtpMail({ to, code, lang, purpose = 'login' }) {
  const payload = otpEmailPayload({ to, code, lang, purpose });
  try {
    await sendEmail(payload);
    return 'sent';
  } catch {
    await queueMail(payload);
    return 'queued';
  }
}

const PRICE_COPY = {
  es: {
    subject: (price) => `Nuevo precio del oro: ${price} USD/g (24K)`,
    intro: 'Se publicó un nuevo precio de referencia en El Toque de Oro.',
    cta: 'Ver el gráfico y la tabla completa',
  },
  en: {
    subject: (price) => `New gold price: ${price} USD/g (24K)`,
    intro: 'A new reference price was published on El Toque de Oro.',
    cta: 'See the chart and full table',
  },
};

export async function queuePriceMail({ to, price, effectiveAt, lang = 'es' }) {
  const copy = PRICE_COPY[lang] || PRICE_COPY.es;
  const subject = copy.subject(Number(price).toFixed(2));
  const text = `${copy.intro}\n\n${effectiveAt}\n\n${copy.cta}: ${config.siteUrl}${lang === 'en' ? '/en' : ''}/\n`;
  const html = `<!doctype html>
<html lang="${lang}"><body style="margin:0;background:#0d0d10;padding:32px 16px;font-family:Manrope,Arial,sans-serif;color:#ededf0">
  <div style="max-width:480px;margin:0 auto;background:#16161a;border:1px solid #2c2c34;border-radius:18px;padding:32px">
    <p style="margin:0 0 8px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#e6b63a">El Toque de Oro</p>
    <p style="margin:0 0 16px;color:#b8b8c2;line-height:1.6">${copy.intro}</p>
    <p style="margin:0 0 4px;font-size:30px;font-weight:700;color:#e6b63a">${Number(price).toFixed(2)} <span style="font-size:14px;color:#8b8b96">USD/g</span></p>
    <p style="margin:0 0 24px;color:#8b8b96;font-size:13px">${effectiveAt}</p>
    <a href="${config.siteUrl}${lang === 'en' ? '/en' : ''}/" style="display:inline-block;background:#e6b63a;color:#16161a;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px">${copy.cta}</a>
  </div>
</body></html>`;
  const runAt = nowIso();
  return queueMail({ to, subject, text, html, runAt });
}

/**
 * Procesa trabajos pendientes. En desarrollo, sin SMTP, el correo se imprime
 * en consola y el trabajo se marca como enviado.
 */
export async function processJobs(limit = 25) {
  const now = nowIso();
  const jobs = await q.all(
    `SELECT * FROM jobs WHERE status = 'pending' AND run_at <= ? ORDER BY run_at ASC LIMIT ?`,
    [now, limit],
  );
  const results = [];
  for (const job of jobs) {
    let payload;
    try {
      payload = JSON.parse(job.payload);
    } catch {
      await markJob(job.id, 'failed', 'payload inválido');
      continue;
    }
    try {
      if (job.kind === 'email') {
        await sendEmail(payload);
      } else if (job.kind === 'push') {
        const { sendPushPayload } = await import('./push.js');
        await sendPushPayload(payload);
      } else {
        throw new Error(`Trabajo desconocido: ${job.kind}`);
      }
      await markJob(job.id, 'done', null);
      results.push({ id: job.id, ok: true });
    } catch (error) {
      const attempts = Number(job.attempts || 0) + 1;
      const failed = attempts >= 5;
      await q.run(
        `UPDATE jobs SET status = ?, attempts = ?, last_error = ?, run_at = ?, updated_at = ? WHERE id = ?`,
        [
          failed ? 'failed' : 'pending',
          attempts,
          String(error?.message || error).slice(0, 500),
          addMinutes(nowIso(), Math.min(60, 2 ** attempts)),
          nowIso(),
          job.id,
        ],
      );
      results.push({ id: job.id, ok: false, error: String(error?.message || error) });
    }
  }
  return results;
}

async function markJob(id, status, error) {
  await q.run(`UPDATE jobs SET status = ?, last_error = ?, updated_at = ? WHERE id = ?`, [
    status,
    error,
    nowIso(),
    id,
  ]);
}

async function sendEmail(payload) {
  const tx = getTransporter();
  if (!tx) {
    if (!isProd) {
      console.info(
        `[mail:dev] to=${payload.to} subject=${JSON.stringify(payload.subject)}\n${payload.text}`,
      );
      return;
    }
    throw new Error('SMTP no configurado');
  }
  await tx.sendMail({
    from: config.smtp.from,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
    replyTo: payload.replyTo || undefined,
  });
}

export function mailerConfigured() {
  return Boolean(config.smtp.host && config.smtp.user);
}
