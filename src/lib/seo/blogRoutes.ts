import type { Locale } from '@/lib/i18n/translations';

type TranslatedLocale = Exclude<Locale, 'fr'>;
type PathsByLocale = Partial<Record<Locale, string>>;

/** Ordre des langues (repris ici : importer src/lib/i18n/routing créerait une boucle d'imports). */
const BLOG_LOCALES: readonly Locale[] = ['fr', 'en', 'ar'];

/**
 * Traductions du blog : l'adresse de chaque version traduite, le segment qui suit /blog/.
 *
 * Le français est la langue d'origine : tout article existe d'abord en français, à /blog/<slug>
 * (src/content/blog/<slug>.ts), et ce slug français sert de clé ici. Une traduction prend une adresse
 * en anglais latin, la même en anglais et en arabe (comme les pages SEO, src/lib/seo/routes.ts) :
 * /en/blog/<adresse> et /ar/blog/<adresse>. Son texte est dans src/content/blog/<langue>/<slug français>.ts,
 * enregistré dans src/content/blog/index.ts. Un article absent d'ici n'existe qu'en français.
 *
 * Ce fichier est importé côté client (sélecteur de langue) : il ne doit contenir que des adresses.
 */
const TRANSLATED_SLUGS: Record<string, Partial<Record<TranslatedLocale, string>>> = {
  'guide-aeroport-mohammed-v': {
    en: 'casablanca-mohammed-v-airport-guide',
    ar: 'casablanca-mohammed-v-airport-guide',
  },
  'prix-location-voiture-casablanca': {
    en: 'car-rental-prices-casablanca',
    ar: 'car-rental-prices-casablanca',
  },
  'caution-location-voiture-maroc': {
    en: 'car-rental-deposit-morocco',
    ar: 'car-rental-deposit-morocco',
  },
  'mre-reserver-voiture-ete': {
    en: 'moroccans-abroad-summer-car-rental',
    ar: 'moroccans-abroad-summer-car-rental',
  },
  'louer-voiture-maroc-permis-etranger': {
    en: 'car-rental-morocco-foreign-driving-licence',
    ar: 'car-rental-morocco-foreign-driving-licence',
  },
};

/**
 * BROUILLONS : traductions dont l'adresse est réservée ci-dessus mais dont le texte n'est pas écrit
 * (squelette marqué « TODO »). Tant qu'une langue figure ici, la traduction N'EXISTE PAS : aucune
 * route (404), aucun hreflang, absente du sitemap et de la liste du blog de cette langue, et le
 * sélecteur de langue renvoie vers l'accueil.
 *
 * Publier une traduction :
 *   1. écrire le texte dans src/content/blog/<langue>/<slug français>.ts (plus aucun « TODO »),
 *      avec ses propres datePublished et dateModified (date de la traduction, reprise par le sitemap) ;
 *   2. retirer la langue de la liste ci-dessous (supprimer la ligne quand la liste devient vide).
 * Un test (__tests__/unit/seoDrafts.test.ts) refuse une traduction publiée sans texte ou contenant encore « TODO ».
 */
const DRAFTS: Record<string, readonly TranslatedLocale[]> = {};

/** Slugs français des articles qui ont au moins une traduction réservée (brouillon ou publiée). */
export const TRANSLATED_ARTICLE_KEYS = Object.keys(TRANSLATED_SLUGS);

/** Vrai si la traduction est encore un brouillon dans cette langue. Le français n'en est jamais un. */
export function isBlogDraft(frSlug: string, locale: Locale): boolean {
  return locale !== 'fr' && (DRAFTS[frSlug]?.includes(locale) ?? false);
}

/** Adresse réservée d'une traduction, brouillon compris : pour les tests et les outils, jamais pour un lien. */
export function getReservedBlogSlug(frSlug: string, locale: Locale): string | undefined {
  return locale === 'fr' ? frSlug : TRANSLATED_SLUGS[frSlug]?.[locale];
}

/** Slug PUBLIÉ d'un article dans une langue (le français est son propre slug), ou undefined. */
export function getBlogSlug(frSlug: string, locale: Locale): string | undefined {
  if (isBlogDraft(frSlug, locale)) return undefined;
  return getReservedBlogSlug(frSlug, locale);
}

/** Adresses publiées d'un article, par langue et sans préfixe de langue : /blog/<slug>. */
export function getBlogArticlePaths(frSlug: string): PathsByLocale {
  const paths: PathsByLocale = {};
  for (const locale of BLOG_LOCALES) {
    const slug = getBlogSlug(frSlug, locale);
    if (slug) paths[locale] = `/blog/${slug}`;
  }
  return paths;
}

/** Slug français d'un article à partir de son slug dans une langue (traductions publiées seulement). */
export function findBlogKey(locale: Locale, slug: string): string | undefined {
  if (locale === 'fr') return slug;
  return TRANSLATED_ARTICLE_KEYS.find((key) => getBlogSlug(key, locale) === slug);
}

/** Vrai si le blog a au moins un article publié dans cette langue : le français toujours. */
export function blogHasLocale(locale: Locale): boolean {
  return locale === 'fr' || TRANSLATED_ARTICLE_KEYS.some((key) => getBlogSlug(key, locale) !== undefined);
}

/** Adresses de la liste des articles : /blog dans chaque langue qui a au moins un article publié. */
export function getBlogIndexPaths(): PathsByLocale {
  const paths: PathsByLocale = {};
  for (const locale of BLOG_LOCALES) {
    if (blogHasLocale(locale)) paths[locale] = '/blog';
  }
  return paths;
}
