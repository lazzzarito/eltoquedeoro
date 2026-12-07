// Genera variantes de 640 px para las fotos WebP del blog. El original de
// 1000×667 se conserva para pantallas grandes y para Open Graph.
//
// Uso: npm run images:responsive
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const dir = path.resolve('public/blog');
const files = (await readdir(dir)).filter(
  (name) => name.endsWith('.webp') && !/-640\.webp$/i.test(name),
);

let created = 0;
let skipped = 0;
for (const name of files) {
  const source = path.join(dir, name);
  const target = path.join(dir, name.replace(/\.webp$/i, '-640.webp'));
  try {
    await stat(target);
    skipped += 1;
    continue;
  } catch {
    /* la variante aún no existe */
  }
  await sharp(source)
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(target);
  created += 1;
}

console.log(`Variantes 640w: ${created} creadas, ${skipped} ya existían.`);
