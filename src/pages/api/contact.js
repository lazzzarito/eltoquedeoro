import { config } from '../../lib/config.js';
import { queueMail } from '../../lib/mail.js';
import { clientIp, fail, ok, readJson, text } from '../../lib/http.js';
import { rateLimit } from '../../lib/rate-limit.js';

export const prerender = false;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST({ request }) {
  let body;
  try {
    body = await readJson(request, 16 * 1024);
  } catch (error) {
    return fail(error.status || 400, error.message);
  }

  const lang = body.lang === 'en' ? 'en' : 'es';
  const name = text(body.name, 80);
  const email = text(body.email, 160).toLowerCase();
  const subject = text(body.subject, 120);
  const message = text(body.message, 4000);
  const trap = text(body.website, 200);

  // Campo trampa: los bots lo rellenan y los humanos no lo ven.
  if (trap) return ok();

  if (name.length < 2) return fail(400, 'invalid_name');
  if (!EMAIL_RE.test(email)) return fail(400, 'invalid_email');
  if (message.length < 10) return fail(400, 'message_too_short');

  const ip = clientIp(request) || 'unknown';
  const byIp = await rateLimit(`contact:ip:${ip}`, 5, 3600);
  if (!byIp.allowed) return fail(429, 'rate_limited', { retryAfter: byIp.retryAfter });
  const byEmail = await rateLimit(`contact:email:${email}`, 3, 3600);
  if (!byEmail.allowed) return fail(429, 'rate_limited', { retryAfter: byEmail.retryAfter });

  const heading = lang === 'en' ? 'New contact message' : 'Nuevo mensaje de contacto';
  const subjectLine = subject
    ? `${lang === 'en' ? 'Contact' : 'Contacto'}: ${subject}`
    : `${heading} — El Toque de Oro`;
  const bodyText = [
    heading,
    '',
    `${lang === 'en' ? 'Name' : 'Nombre'}: ${name}`,
    `${lang === 'en' ? 'Email' : 'Correo'}: ${email}`,
    subject ? `${lang === 'en' ? 'Subject' : 'Asunto'}: ${subject}` : '',
    '',
    message,
  ]
    .filter((line) => line !== '')
    .join('\n');

  const bodyHtml = `<!doctype html>
<html lang="${lang}"><body style="margin:0;background:#0d0d10;padding:32px 16px;font-family:Arial,sans-serif;color:#ededf0">
  <div style="max-width:560px;margin:0 auto;background:#16161a;border:1px solid #2c2c34;border-radius:14px;padding:28px">
    <p style="margin:0 0 16px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#d4ad45">El Toque de Oro</p>
    <h1 style="margin:0 0 18px;font-size:20px;line-height:1.3">${escapeHtml(heading)}</h1>
    <p style="margin:0 0 4px;color:#8c887f;font-size:12px">${lang === 'en' ? 'Name' : 'Nombre'}</p>
    <p style="margin:0 0 14px">${escapeHtml(name)}</p>
    <p style="margin:0 0 4px;color:#8c887f;font-size:12px">${lang === 'en' ? 'Email' : 'Correo'}</p>
    <p style="margin:0 0 14px">${escapeHtml(email)}</p>
    ${
      subject
        ? `<p style="margin:0 0 4px;color:#8c887f;font-size:12px">${lang === 'en' ? 'Subject' : 'Asunto'}</p><p style="margin:0 0 14px">${escapeHtml(subject)}</p>`
        : ''
    }
    <p style="margin:0 0 4px;color:#8c887f;font-size:12px">${lang === 'en' ? 'Message' : 'Mensaje'}</p>
    <div style="white-space:pre-wrap;line-height:1.6">${escapeHtml(message)}</div>
  </div>
</body></html>`;

  await queueMail({
    to: config.contactEmail,
    replyTo: email,
    subject: subjectLine,
    text: bodyText,
    html: bodyHtml,
  });

  return ok();
}
