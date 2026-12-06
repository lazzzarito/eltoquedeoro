/**
 * Pares de traducción del blog. Solo los artículos de la colección de contenido
 * tienen versión en el otro idioma; las entradas de la base de datos son
 * independientes. Emparejar por fecha daba falsos positivos, así que la relación
 * se declara aquí de forma explícita.
 */
const PAIRS = [
  ['como-calcular-precio-oro-quilates', 'how-to-calculate-gold-price-karats'],
  ['precio-oro-cuba-hoy', 'gold-price-cuba-guide'],
  ['vender-oro-en-cuba-guia', 'selling-gold-cuba-guide'],
];

const ES_TO_EN = new Map(PAIRS);
const EN_TO_ES = new Map(PAIRS.map(([es, en]) => [en, es]));

export function translationSlug(lang, slug) {
  if (!slug) return null;
  return (lang === 'es' ? ES_TO_EN : EN_TO_ES).get(slug) || null;
}
