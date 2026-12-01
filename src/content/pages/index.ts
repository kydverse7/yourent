import { isDraft, type SeoRouteKey } from '@/lib/seo/routes';
import type { Locale } from '@/lib/i18n/translations';
import type { LocalizedPage, PageContent } from '../types';

/**
 * Contenu de chaque page SEO, chargé à la demande.
 * Une page sans contenu répond 404 et n'apparaît pas dans le sitemap.
 * Les squelettes de traduction (marqués « TODO ») sont enregistrés ici comme les autres, mais
 * loadPageContent les écarte tant que leur langue figure dans DRAFTS (src/lib/seo/routes.ts).
 */
const FR: Partial<Record<SeoRouteKey, () => Promise<{ default: LocalizedPage }>>> = {
  'a-propos': () => import('./a-propos'),
  aeroport: () => import('./aeroport'),
  'agence-vs-international': () => import('./agence-vs-international'),
  audi: () => import('./audi'),
  automatique: () => import('./automatique'),
  bouskoura: () => import('./bouskoura'),
  'casa-voyageurs': () => import('./casa-voyageurs'),
  conditions: () => import('./conditions'),
  contact: () => import('./contact'),
  economique: () => import('./economique'),
  faq: () => import('./faq'),
  'longue-duree': () => import('./longue-duree'),
  luxe: () => import('./luxe'),
  'suv-luxe': () => import('./suv-luxe'),
  'luxe-aeroport': () => import('./luxe-aeroport'),
  'luxe-longue-duree': () => import('./luxe-longue-duree'),
  berline: () => import('./berline'),
  maarif: () => import('./maarif'),
  maroc: () => import('./maroc'),
  marrakech: () => import('./marrakech'),
  'livraison-marrakech': () => import('./livraison-marrakech'),
  europe: () => import('./europe'),
  mercedes: () => import('./mercedes'),
  mohammedia: () => import('./mohammedia'),
  mre: () => import('./mre'),
  porsche: () => import('./porsche'),
  'range-rover': () => import('./range-rover'),
  suv: () => import('./suv'),
  tarifs: () => import('./tarifs'),
  volkswagen: () => import('./volkswagen'),
};

const EN: Partial<Record<SeoRouteKey, () => Promise<{ default: PageContent }>>> = {
  'a-propos': () => import('./en/a-propos'),
  aeroport: () => import('./en/aeroport'),
  'agence-vs-international': () => import('./en/agence-vs-international'),
  audi: () => import('./en/audi'),
  automatique: () => import('./en/automatique'),
  bouskoura: () => import('./en/bouskoura'),
  'casa-voyageurs': () => import('./en/casa-voyageurs'),
  conditions: () => import('./en/conditions'),
  contact: () => import('./en/contact'),
  economique: () => import('./en/economique'),
  faq: () => import('./en/faq'),
  'longue-duree': () => import('./en/longue-duree'),
  luxe: () => import('./en/luxe'),
  'suv-luxe': () => import('./en/suv-luxe'),
  'luxe-aeroport': () => import('./en/luxe-aeroport'),
  'luxe-longue-duree': () => import('./en/luxe-longue-duree'),
  berline: () => import('./en/berline'),
  maarif: () => import('./en/maarif'),
  maroc: () => import('./en/maroc'),
  marrakech: () => import('./en/marrakech'),
  'livraison-marrakech': () => import('./en/livraison-marrakech'),
  europe: () => import('./en/europe'),
  mercedes: () => import('./en/mercedes'),
  mohammedia: () => import('./en/mohammedia'),
  mre: () => import('./en/mre'),
  porsche: () => import('./en/porsche'),
  'range-rover': () => import('./en/range-rover'),
  suv: () => import('./en/suv'),
  tarifs: () => import('./en/tarifs'),
  volkswagen: () => import('./en/volkswagen'),
};

const AR: Partial<Record<SeoRouteKey, () => Promise<{ default: PageContent }>>> = {
  'a-propos': () => import('./ar/a-propos'),
  aeroport: () => import('./ar/aeroport'),
  'agence-vs-international': () => import('./ar/agence-vs-international'),
  audi: () => import('./ar/audi'),
  automatique: () => import('./ar/automatique'),
  berline: () => import('./ar/berline'),
  bouskoura: () => import('./ar/bouskoura'),
  'casa-voyageurs': () => import('./ar/casa-voyageurs'),
  conditions: () => import('./ar/conditions'),
  contact: () => import('./ar/contact'),
  economique: () => import('./ar/economique'),
  europe: () => import('./ar/europe'),
  faq: () => import('./ar/faq'),
  'livraison-marrakech': () => import('./ar/livraison-marrakech'),
  'longue-duree': () => import('./ar/longue-duree'),
  luxe: () => import('./ar/luxe'),
  'luxe-aeroport': () => import('./ar/luxe-aeroport'),
  'luxe-longue-duree': () => import('./ar/luxe-longue-duree'),
  maarif: () => import('./ar/maarif'),
  maroc: () => import('./ar/maroc'),
  marrakech: () => import('./ar/marrakech'),
  mercedes: () => import('./ar/mercedes'),
  mohammedia: () => import('./ar/mohammedia'),
  mre: () => import('./ar/mre'),
  porsche: () => import('./ar/porsche'),
  'range-rover': () => import('./ar/range-rover'),
  suv: () => import('./ar/suv'),
  'suv-luxe': () => import('./ar/suv-luxe'),
  tarifs: () => import('./ar/tarifs'),
  volkswagen: () => import('./ar/volkswagen'),
};

export const PAGE_KEYS_WITH_CONTENT = Object.keys(FR) as SeoRouteKey[];

type LoadOptions = {
  /** Inclure les langues en brouillon (DRAFTS de src/lib/seo/routes.ts) : réservé aux tests et aux outils. */
  includeDrafts?: boolean;
};

/** Contenu publié d'une page dans chaque langue ; une langue en brouillon est absente, comme si elle n'existait pas. */
export async function loadPageContent(
  key: SeoRouteKey,
  { includeDrafts = false }: LoadOptions = {},
): Promise<LocalizedPage | null> {
  const visible = (locale: Locale) => includeDrafts || !isDraft(key, locale);
  const fr = FR[key];
  if (!fr || !visible('fr')) return null;
  const [frModule, enModule, arModule] = await Promise.all([
    fr(),
    visible('en') ? EN[key]?.() : undefined,
    visible('ar') ? AR[key]?.() : undefined,
  ]);
  return {
    ...frModule.default,
    ...(enModule ? { en: enModule.default } : {}),
    ...(arModule ? { ar: arModule.default } : {}),
  };
}
