// Datos de demostración para El Toque de Oro.
//
// Uso:
//   npm run seed:demo
//
// Crea cuentas de ejemplo (algunas verificadas), más de 50 anuncios, restablece
// la tabla de precios al cambio informal de 980 CUP por USD y carga el blog en
// la base de datos. También genera las ilustraciones SVG de los artículos.
//
// En producción exige SEED_DEMO_CONFIRM=1 para evitar ejecuciones accidentales.

import fs from 'node:fs';
import path from 'node:path';
import { q, resetDbForTests } from '../src/lib/db/index.js';
import { config } from '../src/lib/config.js';
import { KARATS, PROVINCES } from '../src/lib/constants.js';
import { addDays, havanaWallClock, nowIso } from '../src/lib/time.js';
import { renderMarkdown } from '../src/lib/blog-db.js';
import { spanishPosts, englishPosts } from './seed-content.mjs';

const CONFIRM = process.env.SEED_DEMO_CONFIRM === '1';
if (config.isProd && !CONFIRM) {
  console.error(
    'Esto borra precios y anuncios de demostración. Ejecuta con SEED_DEMO_CONFIRM=1 si es intencional.',
  );
  process.exit(1);
}

const DEMO_EMAIL_DOMAIN = 'demo.eltoquedeoro.com';
const RATE = 980;

const users = [
  {
    key: 'joyeria',
    name: 'Oro Fino Habana',
    email: `joyeria@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510101',
    province: 'La Habana',
    verified: true,
    category: 'joyeria',
  },
  {
    key: 'comprador',
    name: 'Rafael Compra Oro',
    email: `comprador@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510102',
    province: 'Matanzas',
    verified: true,
    category: 'comprador',
  },
  {
    key: 'vendedor',
    name: 'Marta Oro y Plata',
    email: `vendedor@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510103',
    province: 'Villa Clara',
    verified: true,
    category: 'vendedor',
  },
  {
    key: 'mineria',
    name: 'Mineros de Holguín',
    email: `mineria@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510104',
    province: 'Holguín',
    verified: true,
    category: 'mineria',
  },
  {
    key: 'coleccionista',
    name: 'Colección y Numismática',
    email: `coleccionista@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510105',
    province: 'Camagüey',
    verified: true,
    category: 'coleccionista',
  },
  {
    key: 'inversor',
    name: 'Inversiones Metales',
    email: `inversor@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510106',
    province: 'La Habana',
    verified: true,
    category: 'inversor',
  },
  {
    key: 'empeno',
    name: 'Casa de Empeño Central',
    email: `empeno@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510107',
    province: 'Santiago de Cuba',
    verified: true,
    category: 'empeno',
  },
  {
    key: 'fundicion',
    name: 'Fundición del Caribe',
    email: `fundicion@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510108',
    province: 'Cienfuegos',
    verified: true,
    category: 'fundicion',
  },
  {
    key: 'particular1',
    name: 'Yusmila Pérez',
    email: `particular1@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510201',
    province: 'Pinar del Río',
    verified: false,
  },
  {
    key: 'particular2',
    name: 'Carlos Betancourt',
    email: `particular2@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510202',
    province: 'Santa Clara',
    verified: false,
  },
  {
    key: 'particular3',
    name: 'Dayana Ruiz',
    email: `particular3@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510203',
    province: 'Las Tunas',
    verified: false,
  },
  {
    key: 'particular4',
    name: 'Aldo Martínez',
    email: `particular4@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510204',
    province: 'Bayamo',
    verified: false,
  },
  {
    key: 'particular5',
    name: 'Lisandra Gómez',
    email: `particular5@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510205',
    province: 'Guantánamo',
    verified: false,
  },
  {
    key: 'particular6',
    name: 'Ernesto Valdés',
    email: `particular6@${DEMO_EMAIL_DOMAIN}`,
    whatsapp: '+5355510206',
    province: 'Ciego de Ávila',
    verified: false,
  },
];

// Algunas provincias se escriben distinto en la conversación diaria, pero el
// mercado solo admite los nombres oficiales.
const provinceFix = {
  'Santa Clara': 'Villa Clara',
  Bayamo: 'Granma',
};

const vendoNotes = [
  'Cadena de {k}K con cierre revisado. Peso comprobado en balanza digital delante del comprador.',
  'Anillo de {k}K, poco uso, sin golpes ni reparaciones. Se puede ver con calma.',
  'Par de aros de {k}K, macizos. Entrego con la caja original y el pesaje anotado.',
  'Pulsera de {k}K, eslabón firme. La vendo porque cambié de medida.',
  'Pieza heredada de {k}K. Prefiero que la revise un comprador serio antes de hablar de precio.',
  'Dije de {k}K con poco desgaste. Peso real {g} g, sin baño ni relleno.',
  'Medalla de {k}K, buen terminado. Acepto revisión en joyería si el comprador la paga.',
  'Juego de anillo y candongas de {k}K. Todo pesa junto, no vendo por separado.',
  'Cadena tejida de {k}K, pesa {g} g. El cierre es nuevo, cambiado hace poco.',
  'Sortija de {k}K con piedra pequeña. La montura está firme y el oro es macizo.',
  'Manilla de {k}K, trabajo cubano. Tiene marca de contraste y se nota el oro bueno.',
  'Broche de {k}K, pieza antigua pero completa. Ideal para quien colecciona o para fundir.',
  'Dos cadenas de {k}K, se venden juntas. Peso total {g} g, sin descuento por separado.',
  'Aretes largos de {k}K, livianos y cómodos. Los tengo guardados desde hace años.',
];

const comproNotes = [
  'Compro oro de {k}K en cualquier estado. Pago al momento después de pesar y revisar.',
  'Recibo piezas de {k}K rotas o incompletas. No importa si falta el par.',
  'Comprador serio de {k}K. Puedo trasladarme si el lote vale la pena.',
  'Compro cadenas y anillos de {k}K. Precio según peso real, sin cuentos.',
  'Busco oro de {k}K para fundición. Pago en efectivo o transferencia, como prefiera.',
  'Compro lotes pequeños de {k}K. Ideal si tiene varias piezas sin uso.',
  'Recibo medallas y dijes de {k}K. Revisión delante de usted y pesaje claro.',
  'Comprador de {k}K con balanza certificada. Atiendo en mi local o a domicilio.',
  'Compro oro viejo de {k}K, aunque esté opaco. El valor está en el metal.',
  'Me interesan piezas de {k}K de más de {g} g. Puedo mejorar la oferta por volumen.',
  'Compro aros, pulseras y cadenas de {k}K. Sin límite de cantidad si el precio cuadra.',
  'Recibo oro de {k}K para un cliente que busca piezas completas. Pago justo y rápido.',
  'Compro cualquier pieza de {k}K, con o sin piedras. Las piedras no se pagan.',
  'Busco oro de {k}K en La Habana y alrededores. Coordinamos por WhatsApp.',
];

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function officialProvince(province) {
  return provinceFix[province] || province;
}

/** Tabla base en USD por gramo: los valores pedidos y el resto proporcional al 24K. */
function seedKaratTable() {
  const base24 = 107;
  const table = { 18: 80.25, 14: 61.25, 10: 41.25, 8: 31.25 };
  for (const karat of KARATS) {
    if (!table[karat]) table[karat] = round((base24 * karat) / 24);
  }
  table[24] = base24;
  return table;
}

async function seedUsers() {
  const now = nowIso();
  const verifiedUntil = addDays(now, 365);
  const ids = new Map();

  for (const user of users) {
    const province = officialProvince(user.province);
    const existing = await q.get('SELECT id FROM users WHERE email = ?', [user.email]);
    if (existing) {
      await q.run(
        `UPDATE users
            SET name = ?, whatsapp = ?, province = ?, status = 'active',
                email_verified_at = COALESCE(email_verified_at, ?),
                verified = ?, verified_at = ?, verified_until = ?, account_category = ?,
                updated_at = ?
          WHERE id = ?`,
        [
          user.name,
          user.whatsapp,
          province,
          now,
          user.verified ? 1 : 0,
          user.verified ? now : null,
          user.verified ? verifiedUntil : null,
          user.verified ? user.category : null,
          now,
          existing.id,
        ],
      );
      ids.set(user.key, existing.id);
      continue;
    }

    const { lastInsertRowid } = await q.run(
      `INSERT INTO users
         (email, name, whatsapp, province, role, status, email_verified_at,
          verified, verified_at, verified_until, account_category, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'user', 'active', ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.email,
        user.name,
        user.whatsapp,
        province,
        now,
        user.verified ? 1 : 0,
        user.verified ? now : null,
        user.verified ? verifiedUntil : null,
        user.verified ? user.category : null,
        now,
        now,
      ],
    );
    ids.set(user.key, lastInsertRowid);
  }

  return ids;
}

async function resetPrices() {
  const now = nowIso();
  const nowMs = Date.now();
  const seeds = seedKaratTable();
  const DAY = 86400000;

  await q.run('DELETE FROM prices');

  for (let day = 29; day >= 0; day -= 1) {
    const progress = (29 - day) / 29;
    const wobble = Math.sin(day * 0.9) * 0.006;
    const factor = day === 0 ? 1 : 0.93 + 0.07 * progress + wobble;
    const prices = {};
    for (const karat of KARATS) {
      prices[String(karat)] = round(seeds[karat] * factor);
    }
    // El último día conserva exactamente la tabla solicitada.
    if (day === 0) {
      for (const karat of KARATS) prices[String(karat)] = seeds[karat];
    }

    const when = new Date(nowMs - 3600000 - day * DAY);
    const effectiveAt = havanaWallClock(when);
    const note =
      day === 0
        ? 'Cierre del día. Cambio informal de referencia.'
        : day % 7 === 0
          ? 'Revisión semanal del mercado informal.'
          : 'Actualización diaria de referencia.';

    await q.run(
      `INSERT INTO prices
         (effective_at, rate, prices_json, note, status, scheduled_for, published_at, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'published', NULL, ?, NULL, ?, ?)`,
      [
        effectiveAt,
        RATE,
        JSON.stringify(prices),
        note,
        when.toISOString(),
        now,
        now,
      ],
    );
  }

  return seeds;
}

async function resetListings(userIds, seeds) {
  const ids = [...userIds.values()];
  if (ids.length) {
    const marks = ids.map(() => '?').join(', ');
    await q.run(`DELETE FROM listings WHERE user_id IN (${marks})`, ids);
  }

  const now = nowIso();
  let index = 0;
  let inserted = 0;

  for (const user of users) {
    const userId = userIds.get(user.key);
    if (!userId) continue;
    const count = user.verified ? 5 : 3;
    const province = officialProvince(user.province);

    for (let i = 0; i < count; i += 1) {
      const karat = KARATS[(index * 2 + i * 3) % KARATS.length];
      const gramsPick = [2.4, 3.1, 4.8, 5.5, 6.2, 7.5, 8.4, 10.2, 12.5, 15.8, 20.0, 24.5];
      const grams = gramsPick[(index + i) % gramsPick.length];
      const kind = (index + i) % 2 === 0 ? 'vendo' : 'compro';
      const currency = index % 5 === 0 ? 'CUP' : 'USD';
      const factor =
        kind === 'vendo'
          ? 0.9 + ((index % 7) * 0.012)
          : 0.64 + ((index % 6) * 0.018);
      const usdTotal = round(seeds[karat] * grams * factor);
      const price = currency === 'CUP' ? Math.round((usdTotal * RATE) / 10) * 10 : usdTotal;
      const loanedProvince =
        index % 4 === 0 && province !== 'La Habana' ? 'La Habana' : province;
      const safeProvince = PROVINCES.includes(loanedProvince) ? loanedProvince : 'La Habana';
      const templates = kind === 'vendo' ? vendoNotes : comproNotes;
      const note = templates[(index + i) % templates.length]
        .replaceAll('{k}', String(karat))
        .replaceAll('{g}', String(grams).replace('.', ','));
      const featured = user.verified && (i === 0 || (i === 2 && index % 3 === 0)) ? 1 : 0;
      const created = new Date(Date.now() - (index + 1) * 7.4 * 3600000).toISOString();
      const expires = addDays(now, 30 - (index % 6));

      await q.run(
        `INSERT INTO listings
           (user_id, kind, kilates, grams, price, currency, province, whatsapp, note,
            status, featured, views, created_at, updated_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?)`,
        [
          userId,
          kind,
          karat,
          grams,
          price,
          currency,
          safeProvince,
          user.whatsapp,
          note,
          featured,
          18 + ((index * 13) % 160),
          created,
          created,
          expires,
        ],
      );
      inserted += 1;
      index += 1;
    }
  }

  return inserted;
}

function postDate(value) {
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : nowIso();
}

async function seedPosts() {
  const now = nowIso();
  let inserted = 0;
  let updated = 0;

  for (const post of [...spanishPosts, ...englishPosts]) {
    const body = String(post.body || '').trim();
    const images = Array.isArray(post.images) ? post.images.slice(0, 12) : [];
    const tags = Array.isArray(post.tags) ? post.tags.slice(0, 10) : [];
    const html = renderMarkdown(body);
    const publishedAt = postDate(post.date);
    const existing = await q.get('SELECT id FROM posts WHERE slug = ?', [post.slug]);

    if (existing) {
      await q.run(
        `UPDATE posts
            SET lang = ?, title = ?, description = ?, body = ?, html = ?, images_json = ?,
                tags_json = ?, author = 'El Toque de Oro', status = 'published',
                published_at = ?, updated_at = ?
          WHERE id = ?`,
        [
          post.lang,
          post.title,
          post.description,
          body,
          html,
          JSON.stringify(images),
          JSON.stringify(tags),
          publishedAt,
          now,
          existing.id,
        ],
      );
      updated += 1;
    } else {
      await q.run(
        `INSERT INTO posts
           (slug, lang, title, description, body, html, images_json, tags_json, author,
            status, published_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'El Toque de Oro', 'published', ?, ?, ?)`,
        [
          post.slug,
          post.lang,
          post.title,
          post.description,
          body,
          html,
          JSON.stringify(images),
          JSON.stringify(tags),
          publishedAt,
          now,
          now,
        ],
      );
      inserted += 1;
    }
  }

  return { inserted, updated };
}

/* --------------------------- ilustraciones SVG --------------------------- */

function motif(kind, gold) {
  switch (kind) {
    case 'bars':
      return `
        <g transform="rotate(-8 600 360)">
          <rect x="470" y="420" width="260" height="74" rx="12" fill="${gold}" opacity=".9"/>
          <rect x="506" y="344" width="230" height="68" rx="11" fill="${gold}" opacity=".78"/>
          <rect x="544" y="274" width="196" height="62" rx="10" fill="${gold}" opacity=".62"/>
        </g>`;
    case 'ring':
      return `
        <circle cx="600" cy="350" r="152" fill="none" stroke="${gold}" stroke-width="34"/>
        <path d="M600 120 L548 196 L600 246 L652 196 Z" fill="${gold}" opacity=".85"/>
        <circle cx="600" cy="350" r="176" fill="none" stroke="${gold}" stroke-width="2" opacity=".3"/>`;
    case 'chain':
      return `
        <g fill="none" stroke="${gold}" stroke-width="17" stroke-linecap="round">
          <ellipse cx="430" cy="350" rx="92" ry="58" transform="rotate(-18 430 350)"/>
          <ellipse cx="600" cy="330" rx="92" ry="58"/>
          <ellipse cx="770" cy="350" rx="92" ry="58" transform="rotate(18 770 350)"/>
        </g>`;
    case 'scale':
      return `
        <g stroke="${gold}" stroke-width="14" stroke-linecap="round" fill="none">
          <path d="M600 200 V486"/>
          <path d="M444 246 H756"/>
          <path d="M600 486 H520 M600 486 H680"/>
          <path d="M444 246 L392 352 H496 Z" fill="${gold}" fill-opacity=".22"/>
          <path d="M756 246 L704 352 H808 Z" fill="${gold}" fill-opacity=".22"/>
        </g>`;
    case 'coin':
      return `
        <circle cx="600" cy="348" r="150" fill="none" stroke="${gold}" stroke-width="18"/>
        <circle cx="600" cy="348" r="112" fill="none" stroke="${gold}" stroke-width="3" opacity=".55"/>
        <path d="M600 278 L626 330 L684 338 L642 378 L652 436 L600 408 L548 436 L558 378 L516 338 L574 330 Z" fill="${gold}" opacity=".85"/>`;
    case 'mine':
      return `
        <g stroke="${gold}" stroke-width="16" stroke-linecap="round" fill="none">
          <path d="M452 520 L706 214"/>
          <path d="M616 168 C664 150 726 166 754 218 C706 204 666 218 640 248"/>
          <path d="M500 470 L470 540 M540 424 L510 494"/>
        </g>`;
    case 'furnace':
      return `
        <path d="M600 150 C650 230 696 268 696 344 C696 418 654 472 600 500 C546 472 504 418 504 344 C504 300 522 274 548 240 C552 300 574 318 584 328 C606 292 606 240 600 150 Z" fill="${gold}" opacity=".82"/>
        <rect x="404" y="500" width="392" height="58" rx="18" fill="${gold}" opacity=".3"/>`;
    case 'loupe':
      return `
        <circle cx="554" cy="330" r="126" fill="none" stroke="${gold}" stroke-width="22"/>
        <path d="M646 422 L760 536" stroke="${gold}" stroke-width="34" stroke-linecap="round"/>
        <circle cx="554" cy="330" r="54" fill="${gold}" opacity=".35"/>`;
    case 'safe':
      return `
        <rect x="428" y="218" width="344" height="316" rx="26" fill="none" stroke="${gold}" stroke-width="20"/>
        <circle cx="600" cy="376" r="92" fill="none" stroke="${gold}" stroke-width="14"/>
        <path d="M600 284 V376 L658 414" stroke="${gold}" stroke-width="12" stroke-linecap="round"/>
        <path d="M468 470 H732" stroke="${gold}" stroke-width="8" opacity=".45"/>`;
    case 'hands':
      return `
        <g fill="${gold}" opacity=".8">
          <path d="M394 470 C420 382 468 330 520 308 C540 300 558 312 552 332 C548 346 530 356 512 366 C548 350 576 350 588 364 C598 376 586 392 566 400 C588 398 604 406 604 420 C604 438 580 446 554 450 C572 456 578 468 568 480 C552 500 510 504 476 500 Z"/>
          <path d="M806 470 C780 382 732 330 680 308 C660 300 642 312 648 332 C652 346 670 356 688 366 C652 350 624 350 612 364 C602 376 614 392 634 400 C612 398 596 406 596 420 C596 438 620 446 646 450 C628 456 622 468 632 480 C648 500 690 504 724 500 Z"/>
        </g>`;
    case 'chart':
      return `
        <g stroke="${gold}" stroke-width="12" stroke-linecap="round">
          <path d="M420 500 V236 M420 500 H790" opacity=".45"/>
          <path d="M462 452 V360 M534 452 V312 M606 452 V346 M678 452 V268 M750 452 V212" stroke-width="42" opacity=".72"/>
          <path d="M456 372 L542 320 L624 340 L710 262 L766 218" stroke-width="10" fill="none"/>
        </g>`;
    case 'certificate':
      return `
        <rect x="432" y="188" width="336" height="360" rx="18" fill="none" stroke="${gold}" stroke-width="14"/>
        <path d="M488 272 H712 M488 326 H712 M488 380 H640" stroke="${gold}" stroke-width="10" stroke-linecap="round" opacity=".55"/>
        <circle cx="680" cy="472" r="52" fill="${gold}" opacity=".78"/>
        <path d="M660 544 L680 502 L700 544" fill="${gold}" opacity=".6"/>`;
    default:
      return `<circle cx="600" cy="350" r="140" fill="${gold}" opacity=".7"/>`;
  }
}

function blogSvg(index) {
  const kinds = [
    'bars',
    'ring',
    'chain',
    'scale',
    'coin',
    'mine',
    'furnace',
    'loupe',
    'safe',
    'hands',
    'chart',
    'certificate',
  ];
  const kind = kinds[(index - 1) % kinds.length];
  const id = String(index).padStart(2, '0');
  const gold = '#e9c46a';
  const rotate = ((index * 37) % 40) - 20;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="Ilustración de oro y mercado">
  <defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101014"/>
      <stop offset=".55" stop-color="#17130d"/>
      <stop offset="1" stop-color="#0a0a0c"/>
    </linearGradient>
    <radialGradient id="glow${id}" cx=".5" cy=".42" r=".6">
      <stop offset="0" stop-color="#e9c46a" stop-opacity=".22"/>
      <stop offset=".65" stop-color="#e9c46a" stop-opacity=".05"/>
      <stop offset="1" stop-color="#e9c46a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7e3a1"/>
      <stop offset=".45" stop-color="#e9c46a"/>
      <stop offset="1" stop-color="#a97a1e"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg${id})"/>
  <rect width="1200" height="675" fill="url(#glow${id})"/>
  <g opacity=".16" stroke="${gold}" fill="none">
    <circle cx="1050" cy="120" r="180"/>
    <circle cx="120" cy="600" r="230"/>
    <path d="M0 560 C180 500 320 620 500 560 S820 500 1200 580"/>
  </g>
  <g transform="rotate(${rotate} 600 350)" opacity=".92">
    ${motif(kind, `url(#gold${id})`)}
  </g>
  <text x="64" y="608" fill="#f3e9d2" font-family="Georgia, 'Times New Roman', serif" font-size="40" letter-spacing="2">El Toque de Oro</text>
  <text x="66" y="642" fill="#a99a7a" font-family="Arial, Helvetica, sans-serif" font-size="19" letter-spacing="5">MERCADO DEL ORO EN CUBA</text>
</svg>
`;
}

function writeBlogImages() {
  const dir = path.resolve(process.cwd(), 'public', 'blog');
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 1; i <= 12; i += 1) {
    const name = `oro-${String(i).padStart(2, '0')}.svg`;
    fs.writeFileSync(path.join(dir, name), blogSvg(i), 'utf8');
  }
  return dir;
}

async function main() {
  const userIds = await seedUsers();
  const seeds = await resetPrices();
  const listingCount = await resetListings(userIds, seeds);
  const posts = await seedPosts();
  const imageDir = writeBlogImages();

  const totalPosts = Number(
    (await q.get("SELECT COUNT(*) AS n FROM posts WHERE status = 'published'"))?.n || 0,
  );
  const verifiedUsers = Number(
    (await q.get("SELECT COUNT(*) AS n FROM users WHERE verified = 1"))?.n || 0,
  );
  const activeListings = Number(
    (await q.get("SELECT COUNT(*) AS n FROM listings WHERE status = 'active'"))?.n || 0,
  );

  console.log('Datos de demostración listos.');
  console.log(`- Cuentas de ejemplo: ${users.length} (${verifiedUsers} verificadas)`);
  console.log(`- Anuncios activos creados: ${listingCount} (total activo: ${activeListings})`);
  console.log(`- Precios: 30 días publicados, cambio ${RATE} CUP/USD`);
  console.log(
    `- Blog: ${posts.inserted} nuevos, ${posts.updated} actualizados (total publicado: ${totalPosts})`,
  );
  console.log(`- Ilustraciones: ${imageDir}`);
  console.log(`- Base de datos: ${config.dbDriver === 'mysql' ? 'MySQL' : config.dataDir}`);
}

try {
  await main();
} finally {
  await resetDbForTests();
}
