/**
 * Pares de traducción del blog. El mapa vive en blog-translations.mjs y cubre
 * las entradas de la base de datos y las de la colección de contenido.
 * Emparejar por fecha daba falsos positivos, así que la relación se declara de
 * forma explícita.
 */
import { pairs } from './blog-translations.mjs';

const ES_TO_EN = new Map(pairs);
const EN_TO_ES = new Map(pairs.map(([es, en]) => [en, es]));

export function translationSlug(lang, slug) {
  if (!slug) return null;
  return (lang === 'es' ? ES_TO_EN : EN_TO_ES).get(slug) || null;
}
