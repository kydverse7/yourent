import type { MetadataRoute } from 'next';
import { ARTICLES, articleVersions, getArticlePaths, listArticles, type LocalizedArticle } from '@/content/blog';
import { loadPageContent, PAGE_KEYS_WITH_CONTENT } from '@/content/pages';
import { DEFAULT_LOCALE, LOCALES, localePath } from '@/lib/i18n/routing';
import type { Locale } from '@/lib/i18n/translations';
import { getBlogIndexPaths } from '@/lib/seo/blogRoutes';
import { getFleetModels } from '@/lib/seo/fleet';
import { getRoutePaths, type SeoRouteKey } from '@/lib/seo/routes';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 3600;

/*
 * Dates de dernière modification du CONTENU, au format AAAA-MM-JJ, tenues à la main.
 * À avancer quand le texte ou les faits d'une page changent réellement, pas pour une retouche de
 * gabarit ou de style. Jamais `new Date()`, jamais la date de mise à jour d'un véhicule en base :
 * elle bouge à chaque passage loué ↔ disponible, et Google cesse alors de croire ces dates.
 * Valeurs de départ : date du dernier commit du fichier de contenu, langue par langue ; 2026-12-01
 * pour les textes enrichis ce jour-là (paragraphes de liens internes, livraison à Marrakech, jetons de prix, FAQ et cautions).
 * Les titres et descriptions meta seuls ne comptent pas : ils ne changent pas le contenu de la page.
 */

/** Une date pour toutes les langues, ou une date par langue quand elles divergent. */
type ContentDate = string | Partial<Record<Locale, string>>;

/** Accueil : textes de l'accueil (src/lib/i18n, _components/home). */
const HOME_LAST_MODIFIED = '2026-12-01';
/** Catalogue : textes de la page liste ; les entrées et sorties de la flotte n'en font pas partie. */
const CATALOGUE_LAST_MODIFIED = '2026-11-26';
/** Fiches véhicule : textes de src/content/models (fr, en, ar) et phrases communes (model.* dans src/lib/i18n). */
const MODEL_PAGES_LAST_MODIFIED = '2026-12-01';

/**
 * Pages SEO (src/content/pages). Une page ajoutée sans date ici ne compile pas.
 * Les langues en brouillon (DRAFTS de src/lib/seo/routes.ts) ne sont pas publiées : en publier une,
 * c'est aussi lui donner sa date ici, ex. berline: { fr: '2026-11-26', en: '2026-11-26', ar: 'AAAA-MM-JJ' }
 * (une langue sans date propre prend celle du français).
 */
const SEO_PAGES_LAST_MODIFIED: Record<SeoRouteKey, ContentDate> = {
  aeroport: '2026-12-01',
  luxe: '2026-12-01',
  'suv-luxe': { fr: '2026-11-26', en: '2026-11-26', ar: '2026-12-01' },
  'luxe-aeroport': { fr: '2026-11-26', en: '2026-11-26', ar: '2026-12-01' },
  'luxe-longue-duree': '2026-12-01',
  berline: { fr: '2026-11-26', en: '2026-11-26', ar: '2026-12-01' },
  suv: '2026-11-26',
  automatique: { fr: '2026-11-05', en: '2026-11-05', ar: '2026-11-26' },
  'longue-duree': '2026-12-01',
  economique: '2026-12-01',
  mercedes: '2026-11-26',
  'range-rover': '2026-12-01',
  porsche: '2026-12-01',
  volkswagen: { fr: '2026-11-26', en: '2026-12-01', ar: '2026-12-01' },
  audi: '2026-11-26',
  maroc: '2026-12-01',
  tarifs: { fr: '2026-11-26', en: '2026-12-01', ar: '2026-12-01' },
  conditions: { fr: '2026-11-26', en: '2026-12-01', ar: '2026-12-01' },
  faq: '2026-11-26',
  'a-propos': '2026-11-26',
  contact: '2026-11-26',
  maarif: { fr: '2026-11-26', en: '2026-12-01', ar: '2026-12-01' },
  'casa-voyageurs': { fr: '2026-11-05', en: '2026-12-01', ar: '2026-12-01' },
  bouskoura: { fr: '2026-11-05', en: '2026-12-01', ar: '2026-12-01' },
  mohammedia: { fr: '2026-11-26', en: '2026-12-01', ar: '2026-12-01' },
  mre: '2026-12-01',
  marrakech: '2026-12-01',
  'livraison-marrakech': '2026-12-01',
  europe: '2026-12-01',
  'agence-vs-international': { fr: '2026-11-05', en: '2026-11-05', ar: '2026-12-01' },
};

type PathsByLocale = Partial<Record<Locale, string>>;
type Entry = MetadataRoute.Sitemap[number];

/** Date d'une langue ; une date mal écrite est omise plutôt que de casser tout le sitemap. */
function dateFor(date: ContentDate, locale: Locale): Date | undefined {
  const value = typeof date === 'string' ? date : (date[locale] ?? date[DEFAULT_LOCALE]);
  const time = value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? undefined : new Date(time);
}

/** Une entrée par langue disponible, chacune annonçant toutes les autres (hreflang). */
function entriesFor(
  paths: PathsByLocale,
  lastModified: ContentDate,
  changeFrequency: Entry['changeFrequency'],
  priority: number,
): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const path = paths[locale];
    if (path) languages[locale] = absoluteUrl(localePath(locale, path));
  }
  const defaultPath = paths[DEFAULT_LOCALE];
  if (defaultPath) languages['x-default'] = absoluteUrl(localePath(DEFAULT_LOCALE, defaultPath));

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of LOCALES) {
    const path = paths[locale];
    if (!path) continue;
    entries.push({
      url: absoluteUrl(localePath(locale, path)),
      lastModified: dateFor(lastModified, locale),
      changeFrequency,
      priority,
      alternates: { languages },
    });
  }
  return entries;
}

function allLocales(path: string): PathsByLocale {
  return { fr: path, en: path, ar: path };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    ...entriesFor(allLocales('/'), HOME_LAST_MODIFIED, 'weekly', 1),
    ...entriesFor(allLocales('/catalogue'), CATALOGUE_LAST_MODIFIED, 'daily', 0.9),
  ];

  /* ── Fiches véhicule : la flotte donne la liste des adresses, pas leur date ── */
  const models = await getFleetModels();
  if (models.length === 0) {
    // getFleetModels renvoie une liste vide quand la base ne répond pas : on le signale.
    console.error('[sitemap] flotte vide ou illisible : le sitemap est publié SANS les fiches véhicule');
  }
  for (const model of models) {
    entries.push(...entriesFor(allLocales(`/catalogue/${model.slug}`), MODEL_PAGES_LAST_MODIFIED, 'weekly', 0.7));
  }

  /* ── Pages SEO : uniquement les langues dont le contenu existe ── */
  for (const key of PAGE_KEYS_WITH_CONTENT) {
    const content = await loadPageContent(key);
    if (!content) continue;
    const routePaths = getRoutePaths(key);
    const paths: PathsByLocale = {};
    for (const locale of LOCALES) {
      if (content[locale] && routePaths[locale]) paths[locale] = routePaths[locale];
    }
    entries.push(...entriesFor(paths, SEO_PAGES_LAST_MODIFIED[key], 'monthly', 0.8));
  }

  /*
   * ── Blog : le français, et chaque traduction publiée (hors brouillons de src/lib/seo/blogRoutes.ts) ──
   * Chaque version porte sa propre date ; la liste d'une langue prend la date de son article le plus récent.
   */
  if (ARTICLES.length > 0) {
    const indexDates: Partial<Record<Locale, string>> = {};
    for (const locale of LOCALES) {
      for (const article of listArticles(locale)) {
        const latest = indexDates[locale];
        if (!latest || article.dateModified > latest) indexDates[locale] = article.dateModified;
      }
    }
    entries.push(...entriesFor(getBlogIndexPaths(), indexDates, 'weekly', 0.6));
    for (const article of ARTICLES) {
      const dates: Partial<Record<Locale, string>> = {};
      for (const [locale, version] of Object.entries(articleVersions(article.slug)) as [Locale, LocalizedArticle][]) {
        dates[locale] = version.dateModified;
      }
      entries.push(...entriesFor(getArticlePaths(article.slug), dates, 'monthly', 0.6));
    }
  }

  return entries;
}
