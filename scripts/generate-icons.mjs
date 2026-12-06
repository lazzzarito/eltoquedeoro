// Genera los iconos de las dos PWA y la imagen social a partir del logo real.
// Uso: node scripts/generate-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

const masterPath = path.resolve('public/logo-bg.webp');
if (!fs.existsSync(masterPath)) {
  throw new Error(
    'Falta public/logo-bg.webp. Copia el logo con fondo naranja a public/logo-bg.webp antes de generar los iconos.',
  );
}

const BG = { r: 240, g: 144, b: 38 };
const ADMIN_BG = { r: 9, g: 17, b: 30 };
const ADMIN_ACCENT = '#4ea8de';

async function roundedLogo(size) {
  const logo = await sharp(masterPath).resize(size, size, { fit: 'cover' }).toBuffer();
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}" fill="#fff"/></svg>`,
  );
  return sharp(logo).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
}

async function icon(size) {
  return sharp(masterPath).resize(size, size, { fit: 'cover' }).png().toBuffer();
}

async function maskable(size) {
  const inner = Math.round(size * 0.78);
  const logo = await icon(inner);
  return sharp({ create: { width: size, height: size, channels: 3, background: BG } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function adminIcon(size, { maskable: isMaskable = false } = {}) {
  const inner = Math.round(size * (isMaskable ? 0.6 : 0.72));
  const logo = await roundedLogo(inner);
  const ring = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <rect x="${size * 0.02}" y="${size * 0.02}" width="${size * 0.96}" height="${size * 0.96}" rx="${size * 0.22}" fill="none" stroke="${ADMIN_ACCENT}" stroke-width="${size * 0.028}"/>
      <circle cx="${size * 0.8}" cy="${size * 0.8}" r="${size * 0.11}" fill="${ADMIN_ACCENT}"/>
      <circle cx="${size * 0.8}" cy="${size * 0.8}" r="${size * 0.055}" fill="${ADMIN_BG}"/>
    </svg>`,
  );
  return sharp({ create: { width: size, height: size, channels: 3, background: ADMIN_BG } })
    .composite([
      { input: logo, gravity: 'center' },
      { input: ring, gravity: 'center' },
    ])
    .png()
    .toBuffer();
}

const files = [
  { name: 'icon-192.png', data: await icon(192) },
  { name: 'icon-512.png', data: await icon(512) },
  { name: 'maskable-512.png', data: await maskable(512) },
  { name: 'apple-touch-icon.png', data: await icon(180) },
  { name: 'admin-192.png', data: await adminIcon(192) },
  { name: 'admin-512.png', data: await adminIcon(512) },
  { name: 'admin-maskable-512.png', data: await adminIcon(512, { maskable: true }) },
];

for (const file of files) {
  await sharp(file.data).toFile(path.join(outDir, file.name));
  console.log('icon', file.name);
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6d269"/>
      <stop offset="0.55" stop-color="#e6b63a"/>
      <stop offset="1" stop-color="#a67c00"/>
    </linearGradient>
    <radialGradient id="bg" cx="0.72" cy="0.2" r="0.8">
      <stop offset="0" stop-color="#e6b63a" stop-opacity="0.22"/>
      <stop offset="0.6" stop-color="#09090b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g opacity="0.12" stroke="#e6b63a" fill="none">
    <circle cx="1030" cy="130" r="230"/>
    <circle cx="1030" cy="130" r="150"/>
    <circle cx="1030" cy="130" r="70"/>
  </g>
  <circle cx="130" cy="112" r="38" fill="url(#gold)"/>
  <circle cx="130" cy="112" r="27" fill="none" stroke="#16130a" stroke-opacity="0.55" stroke-width="3"/>
  <text x="190" y="126" fill="#f3f1ea" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="700" letter-spacing="-1">El Toque de Oro</text>
  <text x="80" y="300" fill="#f3f1ea" font-family="Arial, Helvetica, sans-serif" font-size="82" font-weight="800" letter-spacing="-3">Precio del oro</text>
  <text x="80" y="390" fill="#f6d269" font-family="Arial, Helvetica, sans-serif" font-size="82" font-weight="800" letter-spacing="-3">en Cuba, hoy.</text>
  <text x="84" y="466" fill="#a3a1aa" font-family="Arial, Helvetica, sans-serif" font-size="30">Tabla por quilates · Gráfico histórico · Calculadora</text>
  <text x="84" y="548" fill="#78767f" font-family="Arial, Helvetica, sans-serif" font-size="26">eltoquedeoro.com</text>
</svg>`;

const ogLogo = await sharp(masterPath).resize(88, 88, { fit: 'cover' }).png().toBuffer();
await sharp(Buffer.from(ogSvg))
  .composite([{ input: ogLogo, left: 86, top: 68 }])
  .jpeg({ quality: 88 })
  .toFile(path.resolve('public/og-home.jpg'));
console.log('og-home.jpg');
