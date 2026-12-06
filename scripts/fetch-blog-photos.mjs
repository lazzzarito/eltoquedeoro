// Descarga y prepara las fotos reales del blog (CC0 / dominio público).
// Lee scripts/blog-photo-sources.json y escribe:
//   - public/blog/*.webp
//   - public/blog/credits.json
//   - src/lib/blog-photos.mjs
//
// Uso: node scripts/fetch-blog-photos.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SOURCES = path.resolve('scripts/blog-photo-sources.json');
const OUT = path.resolve('public/blog');
const CREDITS = path.join(OUT, 'credits.json');
const MANIFEST = path.resolve('src/lib/blog-photos.mjs');
const WIDTH = 1000;
const HEIGHT = 667;

if (!fs.existsSync(SOURCES)) {
  throw new Error(`Falta ${SOURCES}. Genera primero el listado de fuentes.`);
}

fs.mkdirSync(OUT, { recursive: true });
const sources = JSON.parse(fs.readFileSync(SOURCES, 'utf8'));

const UA =
  'ElToqueDeOroBot/1.0 (https://eltoquedeoro.com; hola@eltoquedeoro.com) Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

async function download(url, attempt = 0) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Referer: new URL(url).origin + '/', Accept: 'image/*,*/*' },
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get('content-type') || '';
    if (!type.startsWith('image/')) throw new Error(`contenido ${type}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 5000) throw new Error('archivo demasiado pequeño');
    return buffer;
  } catch (error) {
    if (attempt >= 3) throw error;
    await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
    return download(url, attempt + 1);
  }
}

const counters = new Map();
const pools = {};
const credits = [];
let ok = 0;

async function processOne(item) {
  const pool = item.pool;
  const index = (counters.get(pool) || 0) + 1;
  counters.set(pool, index);
  const name = `${pool}-${String(index).padStart(2, '0')}.webp`;
  const file = `/blog/${name}`;

  try {
    const input = await download(item.download);
    await sharp(input)
      .rotate()
      .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
      .webp({ quality: 72, effort: 5 })
      .toFile(path.join(OUT, name));

    pools[pool] = pools[pool] || [];
    pools[pool].push(file);
    credits.push({
      file,
      title: item.title,
      creator: item.creator,
      license: item.license,
      source: item.source,
      page: item.page,
    });
    ok += 1;
    console.log('ok', pool, name, item.title.slice(0, 60));
  } catch (error) {
    console.warn('skip', item.source, item.title, '-', error.message);
  }
}

// Descarga en tandas de 4 para no saturar los servidores de origen.
for (let i = 0; i < sources.length; i += 4) {
  await Promise.all(sources.slice(i, i + 4).map(processOne));
}

credits.sort((a, b) => a.file.localeCompare(b.file));
fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 2));

const manifest = `// Fotos reales del blog (CC0 / dominio público). Generado por scripts/fetch-blog-photos.mjs.
// No editar a mano: vuelve a ejecutar el script si cambias las fuentes.
export const photoPools = ${JSON.stringify(pools, null, 2)};

const tagPools = {
  joyas: ['joyas', 'estilo', 'relojes', 'plata', 'oro'],
  mercado: ['vender', 'mercado', 'compra', 'negociación', 'anuncios', 'market', 'selling', 'buying'],
  precio: ['precio', 'quilates', 'peso', 'calculadora', 'inversión', 'ahorro', 'price', 'karats', 'monedas', 'coleccionismo'],
  seguridad: ['seguridad', 'pruebas', 'confianza', 'mitos', 'security', 'care'],
  familia: ['herencias', 'familia', 'regalos', 'inheritance', 'decisions'],
  taller: ['reparaciones', 'talleres', 'herramientas', 'encargos'],
  cultura: ['cultura', 'provincias', 'la-habana', 'curiosidades', 'havana'],
  tecnologia: ['tecnología', 'sitio', 'fotos'],
};

export function poolForTags(tags = []) {
  for (const tag of tags) {
    for (const [pool, names] of Object.entries(tagPools)) {
      if (names.includes(tag)) return pool;
    }
  }
  return 'joyas';
}

const cursors = new Map();

export function photosForPost(tags = [], count = 1) {
  const pool = poolForTags(tags);
  const list = photoPools[pool] || photoPools.joyas || [];
  if (!list.length) return [];
  const start = cursors.get(pool) || 0;
  const result = [];
  for (let i = 0; i < count; i += 1) {
    result.push(list[(start + i) % list.length]);
  }
  cursors.set(pool, (start + count) % list.length);
  return result;
}
`;

fs.writeFileSync(MANIFEST, manifest);
console.log(`\nListo: ${ok}/${sources.length} fotos en ${OUT}`);
console.log('Pools:', Object.fromEntries(Object.entries(pools).map(([k, v]) => [k, v.length])));
