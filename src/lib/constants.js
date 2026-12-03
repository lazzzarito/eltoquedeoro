export const KARATS = [8, 9, 10, 12, 14, 18, 22, 24];

export const KARAT_LABELS = Object.fromEntries(KARATS.map((k) => [k, `${k}K`]));

export const PROVINCES = [
  'Pinar del Río',
  'Artemisa',
  'La Habana',
  'Mayabeque',
  'Matanzas',
  'Villa Clara',
  'Cienfuegos',
  'Sancti Spíritus',
  'Ciego de Ávila',
  'Camagüey',
  'Las Tunas',
  'Holguín',
  'Granma',
  'Santiago de Cuba',
  'Guantánamo',
  'Isla de la Juventud',
];

export const PROVINCES_EN = {
  'Pinar del Río': 'Pinar del Río',
  Artemisa: 'Artemisa',
  'La Habana': 'Havana',
  Mayabeque: 'Mayabeque',
  Matanzas: 'Matanzas',
  'Villa Clara': 'Villa Clara',
  Cienfuegos: 'Cienfuegos',
  'Sancti Spíritus': 'Sancti Spíritus',
  'Ciego de Ávila': 'Ciego de Ávila',
  Camagüey: 'Camagüey',
  'Las Tunas': 'Las Tunas',
  Holguín: 'Holguín',
  Granma: 'Granma',
  'Santiago de Cuba': 'Santiago de Cuba',
  Guantánamo: 'Guantánamo',
  'Isla de la Juventud': 'Isle of Youth',
};

export const LISTING_KINDS = ['vendo', 'compro'];

export const QUILATE_OPTIONS = KARATS;

export const LISTING_LIMIT = 3;
export const LISTING_DAYS = 30;

export function provinceLabel(province, lang = 'es') {
  if (lang === 'en') return PROVINCES_EN[province] || province;
  return province;
}
