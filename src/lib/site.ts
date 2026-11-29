/** URL officielle du site (sans www, sans « / » final). Seule source de vérité. */
export const SITE_URL = 'https://soleana-bienetre.com';

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const PERSON_ID = `${SITE_URL}/#laetitia`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Transforme un chemin (ou une URL) en URL absolue canonique. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return normalizeSiteLinks(path);
  const clean = path.replace(/\/+$/, '');
  return clean ? `${SITE_URL}${clean.startsWith('/') ? '' : '/'}${clean}` : `${SITE_URL}/`;
}

/** Corrige les anciens liens en www (contenus saisis dans l'admin). */
export function normalizeSiteLinks(text: string): string {
  return text.replace(/https?:\/\/www\.soleana-bienetre\.com/g, SITE_URL);
}
