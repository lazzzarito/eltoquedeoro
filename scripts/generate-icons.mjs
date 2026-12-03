// Genera los iconos de las dos PWA y la imagen social a partir de SVG.
// Uso: node scripts/generate-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

const gold = `
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6d269"/>
      <stop offset="0.55" stop-color="#e6b63a"/>
      <stop offset="1" stop-color="#a67c00"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#e6b63a" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#e6b63a" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

function coin(size, { admin = false, padding = 0 } = {}) {
  const inner = size - padding * 2;
  const accent = admin ? '#4ea8de' : '#e6b63a';
  const accentBright = admin ? '#9bd2f5' : '#f6d269';
  const coinGradient = admin
    ? `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accentBright}"/><stop offset="0.55" stop-color="${accent}"/><stop offset="1" stop-color="#1d5f86"/></linearGradient>`
    : `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d269"/><stop offset="0.55" stop-color="#e6b63a"/><stop offset="1" stop-color="#a67c00"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      ${coinGradient}
      <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="${accent}" stop-opacity="0.35"/>
        <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#09090b"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${inner * 0.47}" fill="url(#glow)"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${inner * 0.33}" fill="url(#gold)"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${inner * 0.33}" fill="none" stroke="#16130a" stroke-opacity="0.25" stroke-width="${size * 0.012}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${inner * 0.24}" fill="none" stroke="#16130a" stroke-opacity="0.55" stroke-width="${size * 0.018}"/>
    <path d="M${size / 2} ${size / 2 - inner * 0.12} l${inner * 0.05} ${inner * 0.12} l-${inner * 0.05} ${inner * 0.12} l-${inner * 0.05} -${inner * 0.12} z" fill="#16130a" fill-opacity="0.72"/>
    ${
      admin
        ? `<path d="M${size / 2} ${size * 0.16} l${size * 0.1} ${size * 0.045} v${size * 0.08} c0 ${size * 0.06} -${size * 0.1} ${size * 0.11} -${size * 0.1} ${size * 0.11} s-${size * 0.1} -${size * 0.05} -${size * 0.1} -${size * 0.11} v-${size * 0.08} z" fill="${accentBright}" opacity="0.95"/>`
        : ''
    }
  </svg>`;
}

const files = [
  { name: 'icon-192.png', svg: coin(192), size: 192 },
  { name: 'icon-512.png', svg: coin(512), size: 512 },
  { name: 'maskable-512.png', svg: coin(512, { padding: 54 }), size: 512 },
  { name: 'apple-touch-icon.png', svg: coin(180), size: 180 },
  { name: 'admin-192.png', svg: coin(192, { admin: true }), size: 192 },
  { name: 'admin-512.png', svg: coin(512, { admin: true }), size: 512 },
  { name: 'admin-maskable-512.png', svg: coin(512, { admin: true, padding: 54 }), size: 512 },
];

for (const file of files) {
  await sharp(Buffer.from(file.svg)).png().toFile(path.join(outDir, file.name));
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

await sharp(Buffer.from(ogSvg)).jpeg({ quality: 88 }).toFile(path.resolve('public/og-home.jpg'));
console.log('og-home.jpg');
