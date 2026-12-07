/**
 * Devuelve los atributos `srcset`/`sizes` para una foto del blog. Solo las
 * imágenes WebP de `public/blog/` tienen una variante de 640 px generada por
 * `npm run images:responsive`; el resto se sirve tal cual.
 */
export function blogImageSet(src, sizes = '(max-width: 640px) 100vw, 320px') {
  const value = String(src || '');
  if (!value.startsWith('/blog/') || !value.endsWith('.webp') || value.endsWith('-640.webp')) {
    return { src: value, srcset: null, sizes: null };
  }
  const base = value.slice(0, -'.webp'.length);
  return {
    src: value,
    srcset: `${base}-640.webp 640w, ${value} 1000w`,
    sizes,
  };
}
