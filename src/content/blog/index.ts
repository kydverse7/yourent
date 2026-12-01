import type { Locale } from '@/lib/i18n/translations';
import { getBlogSlug, getReservedBlogSlug } from '@/lib/seo/blogRoutes';
import type { Article, ArticleTranslation } from '../types';
import guideAeroportMohammedVEn from './en/guide-aeroport-mohammed-v';
import prixLocationVoitureCasablancaEn from './en/prix-location-voiture-casablanca';
import cautionLocationVoitureMarocEn from './en/caution-location-voiture-maroc';
import mreReserverVoitureEteEn from './en/mre-reserver-voiture-ete';
import louerVoitureMarocPermisEtrangerEn from './en/louer-voiture-maroc-permis-etranger';
import guideAeroportMohammedVAr from './ar/guide-aeroport-mohammed-v';
import prixLocationVoitureCasablancaAr from './ar/prix-location-voiture-casablanca';
import cautionLocationVoitureMarocAr from './ar/caution-location-voiture-maroc';
import mreReserverVoitureEteAr from './ar/mre-reserver-voiture-ete';
import louerVoitureMarocPermisEtrangerAr from './ar/louer-voiture-maroc-permis-etranger';
import guideAeroportMohammedV from './guide-aeroport-mohammed-v';
import prixLocationVoitureCasablanca from './prix-location-voiture-casablanca';
import cautionLocationVoitureMaroc from './caution-location-voiture-maroc';
import louerVoitureMarocPermisEtranger from './louer-voiture-maroc-permis-etranger';
import aeroportMohammedVCentreVilleCasablanca from './aeroport-mohammed-v-centre-ville-casablanca';
import peagesCasablancaMarrakechRabat from './peages-casablanca-marrakech-rabat';
import conduireACasablanca from './conduire-a-casablanca';
import assuranceFranchiseLocationVoiture from './assurance-franchise-location-voiture';
import roadTripCasablancaMarrakechAgadir from './road-trip-casablanca-marrakech-agadir';
import mreReserverVoitureEte from './mre-reserver-voiture-ete';
import eviterMauvaisesSurprisesLocationMaroc from './eviter-mauvaises-surprises-location-maroc';
import louerVoitureCasablancaGuide from './louer-voiture-casablanca-guide';
import locationVoitureAuMoisCasablanca from './location-voiture-au-mois-casablanca';
import aeroportMarrakechMenaraVoitureLocation from './aeroport-marrakech-menara-voiture-location';
import quelleVoitureLouerFamilleMre from './quelle-voiture-louer-famille-mre';
import louerVoitureDeLuxeCasablancaConseils from './louer-voiture-de-luxe-casablanca-conseils';
import porscheMacanOuRangeRoverEvoqueCasablanca from './porsche-macan-ou-range-rover-evoque-casablanca';
import rangeRoverSportOuVolkswagenTouaregCasablanca from './range-rover-sport-ou-volkswagen-touareg-casablanca';
import locationVoitureMariageCasablanca from './location-voiture-mariage-casablanca';

/** Articles du blog en français, la langue d'origine : leurs traductions sont plus bas. */
export const ARTICLES: Article[] = [
  louerVoitureCasablancaGuide,
  guideAeroportMohammedV,
  prixLocationVoitureCasablanca,
  locationVoitureAuMoisCasablanca,
  cautionLocationVoitureMaroc,
  louerVoitureMarocPermisEtranger,
  quelleVoitureLouerFamilleMre,
  louerVoitureDeLuxeCasablancaConseils,
  porscheMacanOuRangeRoverEvoqueCasablanca,
  rangeRoverSportOuVolkswagenTouaregCasablanca,
  locationVoitureMariageCasablanca,
  aeroportMohammedVCentreVilleCasablanca,
  aeroportMarrakechMenaraVoitureLocation,
  peagesCasablancaMarrakechRabat,
  conduireACasablanca,
  assuranceFranchiseLocationVoiture,
  roadTripCasablancaMarrakechAgadir,
  mreReserverVoitureEte,
  eviterMauvaisesSurprisesLocationMaroc,
];

export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

/*
 * ── Traductions ──
 * Une traduction est un fichier src/content/blog/<langue>/<slug français>.ts, enregistré ci-dessous
 * sous le slug français de l'article. Son adresse et son statut (brouillon ou publiée) sont tenus dans
 * src/lib/seo/blogRoutes.ts : un fichier enregistré ici n'est servi qu'une fois sa langue retirée des brouillons.
 */
const TRANSLATIONS: Record<Exclude<Locale, 'fr'>, Record<string, ArticleTranslation>> = {
  en: {
    'guide-aeroport-mohammed-v': guideAeroportMohammedVEn,
    'prix-location-voiture-casablanca': prixLocationVoitureCasablancaEn,
    'caution-location-voiture-maroc': cautionLocationVoitureMarocEn,
    'mre-reserver-voiture-ete': mreReserverVoitureEteEn,
    'louer-voiture-maroc-permis-etranger': louerVoitureMarocPermisEtrangerEn,
  },
  ar: {
    'guide-aeroport-mohammed-v': guideAeroportMohammedVAr,
    'prix-location-voiture-casablanca': prixLocationVoitureCasablancaAr,
    'caution-location-voiture-maroc': cautionLocationVoitureMarocAr,
    'mre-reserver-voiture-ete': mreReserverVoitureEteAr,
    'louer-voiture-maroc-permis-etranger': louerVoitureMarocPermisEtrangerAr,
  },
};

/** Un article dans une langue. `key` : son slug français, qui relie les versions d'un même article. */
export type LocalizedArticle = Article & { locale: Locale; key: string };

type ListOptions = {
  /** Inclure les traductions en brouillon (src/lib/seo/blogRoutes.ts) : réservé aux tests et aux outils. */
  includeDrafts?: boolean;
};

/** Articles publiés dans une langue, dans l'ordre du blog français. Une langue sans traduction publiée : liste vide. */
export function listArticles(locale: Locale, { includeDrafts = false }: ListOptions = {}): LocalizedArticle[] {
  if (locale === 'fr') return ARTICLES.map((article) => ({ ...article, locale, key: article.slug }));
  return ARTICLES.flatMap((source) => {
    const translation = TRANSLATIONS[locale][source.slug];
    const slug = includeDrafts ? getReservedBlogSlug(source.slug, locale) : getBlogSlug(source.slug, locale);
    return translation && slug ? [{ ...translation, slug, locale, key: source.slug }] : [];
  });
}

/** Article publié d'une langue, depuis son slug dans cette langue. */
export function findLocalizedArticle(locale: Locale, slug: string): LocalizedArticle | undefined {
  return listArticles(locale).find((article) => article.slug === slug);
}

/** Versions publiées d'un article, par langue, depuis son slug français : hreflang et sitemap n'annoncent qu'elles. */
export function articleVersions(key: string): Partial<Record<Locale, LocalizedArticle>> {
  const versions: Partial<Record<Locale, LocalizedArticle>> = {};
  for (const locale of ['fr', 'en', 'ar'] as const) {
    const version = listArticles(locale).find((article) => article.key === key);
    if (version) versions[locale] = version;
  }
  return versions;
}

/** Adresses des versions publiées d'un article (/blog/<slug>, sans préfixe de langue) : hreflang et canonical. */
export function getArticlePaths(key: string): Partial<Record<Locale, string>> {
  const paths: Partial<Record<Locale, string>> = {};
  for (const [locale, version] of Object.entries(articleVersions(key)) as [Locale, LocalizedArticle][]) {
    paths[locale] = `/blog/${version.slug}`;
  }
  return paths;
}
