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

/** WhatsApp oficial del sitio. Todo contacto general pasa por aquí. */
export const SITE_WHATSAPP = '+5354703466';
export const SITE_WHATSAPP_DIGITS = '5354703466';
export const PREMIUM_PRICE_USD = 9.99;

export const ACCOUNT_CATEGORIES = [
  'joyeria',
  'comprador',
  'vendedor',
  'mineria',
  'coleccionista',
  'inversor',
  'empeno',
  'fundicion',
];

export const ACCOUNT_CATEGORY_LABELS = {
  es: {
    joyeria: 'Joyería',
    comprador: 'Comprador',
    vendedor: 'Vendedor',
    mineria: 'Minería',
    coleccionista: 'Coleccionista',
    inversor: 'Inversor',
    empeno: 'Casa de empeño',
    fundicion: 'Fundición',
  },
  en: {
    joyeria: 'Jewellery',
    comprador: 'Buyer',
    vendedor: 'Seller',
    mineria: 'Mining',
    coleccionista: 'Collector',
    inversor: 'Investor',
    empeno: 'Pawn shop',
    fundicion: 'Refining',
  },
};

export function accountCategoryLabel(category, lang = 'es') {
  if (!category) return '';
  return ACCOUNT_CATEGORY_LABELS[lang]?.[category] || ACCOUNT_CATEGORY_LABELS.es[category] || category;
}

export function isValidAccountCategory(category) {
  return ACCOUNT_CATEGORIES.includes(String(category || '').trim());
}

export function whatsappHref(digits, message = '') {
  const clean = String(digits || '').replace(/[^\d]/g, '');
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function siteWhatsappHref(message = '') {
  return whatsappHref(SITE_WHATSAPP_DIGITS, message);
}

export function provinceLabel(province, lang = 'es') {
  if (lang === 'en') return PROVINCES_EN[province] || province;
  return province;
}
