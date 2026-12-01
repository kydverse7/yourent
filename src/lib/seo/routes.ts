import type { Locale } from '@/lib/i18n/translations';

/**
 * Registre des pages SEO : une clé stable, une adresse par langue.
 * Ce fichier est importé côté client (sélecteur de langue) : il ne doit contenir que des adresses.
 * Une langue absente signifie que la page n'existe pas dans cette langue.
 * Une langue listée dans DRAFTS (plus bas) a son adresse réservée mais n'est pas publiée.
 * Convention : l'anglais et l'arabe partagent la même adresse, en anglais latin.
 */
const COMMERCIAL = {
  aeroport: {
    fr: '/location-voiture-aeroport-casablanca',
    en: '/car-rental-casablanca-airport',
    ar: '/car-rental-casablanca-airport',
  },
  luxe: {
    fr: '/location-voiture-luxe-casablanca',
    en: '/luxury-car-rental-casablanca',
    ar: '/luxury-car-rental-casablanca',
  },
  /** Voitures de luxe : trois intentions distinctes de la page « luxe » (carrosserie, lieu de remise, durée). */
  'suv-luxe': {
    fr: '/location-suv-luxe-casablanca',
    en: '/luxury-suv-rental-casablanca',
    ar: '/luxury-suv-rental-casablanca',
  },
  'luxe-aeroport': {
    fr: '/location-voiture-luxe-aeroport-casablanca',
    en: '/luxury-car-rental-casablanca-airport',
    ar: '/luxury-car-rental-casablanca-airport',
  },
  'luxe-longue-duree': {
    fr: '/location-voiture-luxe-longue-duree-casablanca',
    en: '/long-term-luxury-car-rental-casablanca',
    ar: '/long-term-luxury-car-rental-casablanca',
  },
  berline: {
    fr: '/location-berline-casablanca',
    en: '/sedan-rental-casablanca',
    ar: '/sedan-rental-casablanca',
  },
  suv: {
    fr: '/location-suv-casablanca',
    en: '/suv-rental-casablanca',
    ar: '/suv-rental-casablanca',
  },
  automatique: {
    fr: '/location-voiture-automatique-casablanca',
    en: '/automatic-car-rental-casablanca',
    ar: '/automatic-car-rental-casablanca',
  },
  'longue-duree': {
    fr: '/location-voiture-longue-duree-casablanca',
    en: '/long-term-car-rental-casablanca',
    ar: '/long-term-car-rental-casablanca',
  },
  economique: {
    fr: '/location-voiture-pas-cher-casablanca',
    en: '/cheap-car-rental-casablanca',
    ar: '/cheap-car-rental-casablanca',
  },
  mercedes: {
    fr: '/location-mercedes-casablanca',
    en: '/mercedes-rental-casablanca',
    ar: '/mercedes-rental-casablanca',
  },
  'range-rover': {
    fr: '/location-range-rover-casablanca',
    en: '/range-rover-rental-casablanca',
    ar: '/range-rover-rental-casablanca',
  },
  porsche: {
    fr: '/location-porsche-casablanca',
    en: '/porsche-rental-casablanca',
    ar: '/porsche-rental-casablanca',
  },
  volkswagen: {
    fr: '/location-volkswagen-casablanca',
    en: '/volkswagen-rental-casablanca',
    ar: '/volkswagen-rental-casablanca',
  },
  audi: {
    fr: '/location-audi-casablanca',
    en: '/audi-rental-casablanca',
    ar: '/audi-rental-casablanca',
  },
  maroc: {
    fr: '/location-voiture-maroc',
    en: '/car-rental-morocco',
    ar: '/car-rental-morocco',
  },
  tarifs: { fr: '/tarifs', en: '/prices', ar: '/prices' },
  conditions: {
    fr: '/conditions-de-location',
    en: '/rental-conditions',
    ar: '/rental-conditions',
  },
  faq: { fr: '/faq', en: '/faq', ar: '/faq' },
  'a-propos': { fr: '/a-propos', en: '/about', ar: '/about' },
  contact: { fr: '/contact', en: '/contact', ar: '/contact' },
} as const;

const LOCAL = {
  maarif: {
    fr: '/location-voiture-maarif-casablanca',
    en: '/car-rental-maarif-casablanca',
    ar: '/car-rental-maarif-casablanca',
  },
  'casa-voyageurs': {
    fr: '/location-voiture-gare-casa-voyageurs',
    en: '/car-rental-casa-voyageurs-station',
    ar: '/car-rental-casa-voyageurs-station',
  },
  bouskoura: {
    fr: '/location-voiture-bouskoura',
    en: '/car-rental-bouskoura',
    ar: '/car-rental-bouskoura',
  },
  mohammedia: {
    fr: '/location-voiture-mohammedia',
    en: '/car-rental-mohammedia',
    ar: '/car-rental-mohammedia',
  },
  mre: {
    fr: '/location-voiture-mre-casablanca',
    en: '/car-rental-moroccans-abroad-casablanca',
    ar: '/car-rental-moroccans-abroad-casablanca',
  },
  marrakech: {
    fr: '/location-voiture-casablanca-marrakech',
    en: '/car-rental-casablanca-to-marrakech',
    ar: '/car-rental-casablanca-to-marrakech',
  },
  /** Voiture livrée à Marrakech ou à l'aéroport Marrakech-Ménara, gratuitement : Yourent n'y a pas d'agence. */
  'livraison-marrakech': {
    fr: '/location-voiture-marrakech',
    en: '/car-rental-marrakech',
    ar: '/car-rental-marrakech',
  },
  europe: {
    fr: '/location-voiture-casablanca-depuis-france-europe',
    en: '/car-rental-casablanca-from-europe',
    ar: '/car-rental-casablanca-from-europe',
  },
  'agence-vs-international': {
    fr: '/agence-locale-ou-loueur-international-casablanca',
    en: '/local-agency-or-international-car-rental-casablanca',
    ar: '/local-agency-or-international-car-rental-casablanca',
  },
} as const;

export const SEO_ROUTES = { ...COMMERCIAL, ...LOCAL } as const;

export type SeoRouteKey = keyof typeof SEO_ROUTES;
type RoutePaths = Partial<Record<Locale, string>>;

export const SEO_ROUTE_KEYS = Object.keys(SEO_ROUTES) as SeoRouteKey[];

/**
 * BROUILLONS : langues dont l'adresse est réservée ci-dessus mais dont le texte n'est pas encore écrit.
 *
 * Tant qu'une langue figure ici, la page N'EXISTE PAS dans cette langue : aucune route servie (404),
 * aucun lien (menus, pages liées, liens `route:`), aucun hreflang, absente du sitemap, et le sélecteur
 * de langue renvoie vers l'accueil. Son fichier de contenu, un squelette marqué « TODO », reste dans
 * src/content/pages/<langue>/<clé>.ts et enregistré dans src/content/pages/index.ts.
 *
 * Publier une langue :
 *   1. écrire le texte dans src/content/pages/<langue>/<clé>.ts (plus aucun « TODO ») ;
 *   2. retirer la langue de la liste ci-dessous (supprimer la ligne quand la liste devient vide) ;
 *   3. dater la langue dans SEO_PAGES_LAST_MODIFIED (src/app/sitemap.ts), ex. { fr: '2026-11-26', ar: 'AAAA-MM-JJ' }.
 * Un test (__tests__/unit/seoDrafts.test.ts) refuse toute langue publiée sans contenu ou contenant encore « TODO ».
 */
const DRAFTS: { readonly [K in SeoRouteKey]?: readonly Locale[] } = {};

/** Vrai si la page est encore un brouillon dans cette langue (adresse réservée, non publiée). */
export function isDraft(key: SeoRouteKey, locale: Locale): boolean {
  return DRAFTS[key]?.includes(locale) ?? false;
}

/** Toutes les adresses réservées, brouillons compris : pour les tests et les outils, jamais pour un lien. */
export function getReservedRoutePaths(key: SeoRouteKey): RoutePaths {
  return SEO_ROUTES[key] as RoutePaths;
}

/** Adresses publiées : celles du registre, moins les langues en brouillon. Calculées une fois. */
const PUBLISHED = Object.fromEntries(
  SEO_ROUTE_KEYS.map((key) => {
    const paths: RoutePaths = {};
    for (const [locale, path] of Object.entries(getReservedRoutePaths(key))) {
      if (path && !isDraft(key, locale as Locale)) paths[locale as Locale] = path;
    }
    return [key, paths];
  }),
) as Record<SeoRouteKey, RoutePaths>;

/** Adresses PUBLIÉES d'une page, par langue : la seule source des routes, liens, hreflang et sitemap. */
export function getRoutePaths(key: SeoRouteKey): RoutePaths {
  return PUBLISHED[key];
}

export function getRoutePath(key: SeoRouteKey, locale: Locale): string | undefined {
  return getRoutePaths(key)[locale];
}

/** Retrouve une page depuis son segment d'adresse (ex. « tarifs ») dans une langue. */
export function findRouteBySlug(locale: Locale, slug: string): SeoRouteKey | undefined {
  return SEO_ROUTE_KEYS.find((key) => getRoutePaths(key)[locale] === `/${slug}`);
}

/** Tous les couples langue + segment à générer. */
export function allSeoParams(): { locale: Locale; seoSlug: string }[] {
  const params: { locale: Locale; seoSlug: string }[] = [];
  for (const key of SEO_ROUTE_KEYS) {
    for (const [locale, path] of Object.entries(getRoutePaths(key))) {
      if (path) params.push({ locale: locale as Locale, seoSlug: path.slice(1) });
    }
  }
  return params;
}
