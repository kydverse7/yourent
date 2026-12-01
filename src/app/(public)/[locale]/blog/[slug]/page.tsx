import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { articleVersions, findLocalizedArticle, getArticlePaths, listArticles } from '@/content/blog';
import { loadPageContent } from '@/content/pages';
import Link from '@/lib/i18n/LocaleLink';
import { isLocale, LOCALES, localePath } from '@/lib/i18n/routing';
import { getFleetModels, getFleetStats } from '@/lib/seo/fleet';
import { t as tr, type Locale } from '@/lib/i18n/translations';
import { BUSINESS_ID, breadcrumbNode, businessNode, faqNode, jsonLdString, WEBSITE_ID, websiteNode } from '@/lib/seo/jsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { getRoutePath, type SeoRouteKey } from '@/lib/seo/routes';
import { absoluteUrl } from '@/lib/site';
import {
  plainText,
  RelatedLinks,
  resolveTokens,
  RichText,
  SeoFaq,
  SeoSections,
  SeoToc,
  type TextTokens,
} from '../../_components/seo/SeoBlocks';
import { SEO_LABELS } from '../../_components/seo/seoLabels';
import { Breadcrumbs, CtaBand, InlineCta, RelatedCards } from '../../_components/ui/PageParts';
import { formatArticleDate, readingMinutes } from '../blogMeta';

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

/** Les articles publiés de chaque langue : le français en entier, les traductions hors brouillon. */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => listArticles(locale).map((article) => ({ locale, slug: article.slug })));
}

/* ── Bloc « Pages utiles » : 2 ou 3 pages commerciales et le guide pilier ── */

/** Slug français du guide pilier ; le lien n'apparaît que dans les langues où il est publié. */
const PILLAR_KEY = 'louer-voiture-casablanca-guide';
const PILLAR_LABEL: Record<Locale, string> = {
  fr: 'Le guide complet pour louer une voiture à Casablanca',
  en: 'The complete guide to renting a car in Casablanca',
  ar: 'الدليل الكامل لكراء سيارة في الدار البيضاء',
};
const USEFUL_TITLE: Record<Locale, string> = { fr: 'Pages utiles', en: 'Useful pages', ar: 'صفحات مفيدة' };
/** Pages d'information : elles restent dans « À voir aussi », en bas de l'article. */
const INFO_PAGES = new Set<SeoRouteKey>(['tarifs', 'conditions', 'faq', 'a-propos', 'contact', 'agence-vs-international']);
/** Pages commerciales proposées quand l'article en cite moins de deux. */
const FALLBACK_PAGES: SeoRouteKey[] = ['aeroport', 'luxe'];

/** Les pages commerciales citées par l'article (trois au plus) et publiées dans sa langue, complétées si besoin. */
function pickUsefulPages(related: SeoRouteKey[], locale: Locale): SeoRouteKey[] {
  const keys = related.filter((key) => !INFO_PAGES.has(key) && getRoutePath(key, locale)).slice(0, 3);
  for (const key of FALLBACK_PAGES) {
    if (keys.length < 2 && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

/** Libellé court de chaque page (celui du fil d'Ariane) ; une page sans contenu dans la langue est écartée. */
async function withLabels(keys: SeoRouteKey[], locale: Locale): Promise<{ key: SeoRouteKey; label: string }[]> {
  const items = await Promise.all(
    keys.map(async (key) => {
      const content = (await loadPageContent(key))?.[locale];
      return content ? { key, label: content.breadcrumb } : null;
    }),
  );
  return items.filter((item): item is { key: SeoRouteKey; label: string } => item !== null);
}

async function getTokens(locale: Locale): Promise<TextTokens> {
  const [models, stats] = await Promise.all([getFleetModels(), getFleetStats()]);
  return {
    minPrice: stats.minPrice,
    maxPrice: stats.maxPrice,
    fleetMin: stats.minPrice,
    vehicleCount: stats.vehicleCount,
    modelCount: stats.modelCount,
    prices: Object.fromEntries(models.map((model) => [model.slug, model.minTarif])),
    locale,
  };
}

function resolveArticle(locale: string, slug: string) {
  return isLocale(locale) ? findLocalizedArticle(locale, slug) : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = resolveArticle(locale, slug);
  if (!article) return {};
  const tokens = await getTokens(article.locale);
  // hreflang réciproque entre les seules versions publiées, x-default vers le français.
  return buildMetadata({
    locale: article.locale,
    paths: getArticlePaths(article.key),
    title: resolveTokens(article.metaTitle, tokens),
    description: resolveTokens(article.metaDescription, tokens),
    type: 'article',
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const article = resolveArticle(rawLocale, slug);
  if (!article) notFound();

  const { locale } = article;
  const labels = SEO_LABELS[locale];
  const t = (key: string) => tr(locale, key);
  const path = `/blog/${article.slug}`;
  const url = absoluteUrl(localePath(locale, path));
  const pillar = articleVersions(PILLAR_KEY)[locale];
  const usefulKeys = pickUsefulPages(article.related, locale);
  const [tokens, stats, useful, related] = await Promise.all([
    getTokens(locale),
    getFleetStats(),
    withLabels(usefulKeys, locale),
    // « À voir aussi » : le reste des pages liées, sans répéter les pages utiles.
    withLabels(
      article.related.filter((key) => !usefulKeys.includes(key)),
      locale,
    ),
  ]);
  const usefulLinks = [
    ...useful.flatMap(({ key, label }) => {
      const href = getRoutePath(key, locale);
      return href ? [{ href, label }] : [];
    }),
    ...(useful.length < 3 ? [{ href: '/catalogue', label: t('footer.link.catalogue') }] : []),
    ...(pillar && article.key !== PILLAR_KEY ? [{ href: `/blog/${pillar.slug}`, label: PILLAR_LABEL[locale] }] : []),
  ];

  const faq = article.faq.map((item) => ({ q: plainText(item.q, tokens), a: plainText(item.a, tokens) }));
  const jsonLd = jsonLdString([
    websiteNode(locale),
    businessNode(locale, stats),
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: plainText(article.h1, tokens),
      description: plainText(article.metaDescription, tokens),
      image: absoluteUrl('/image-casablanca.jpg'),
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: locale,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntityOfPage: url,
      author: { '@id': BUSINESS_ID },
      publisher: { '@id': BUSINESS_ID },
    },
    breadcrumbNode(
      locale,
      [
        { name: labels.home, path: '/' },
        { name: labels.blog, path: '/blog' },
        { name: article.h1, path },
      ],
      path,
    ),
    ...(faq.length > 0 ? [faqNode(locale, faq, path)] : []),
  ]);

  const updated = formatArticleDate(article.dateModified, locale);
  const minutes = readingMinutes(article);
  // « À lire aussi » : trois autres articles de la même langue, les plus récemment mis à jour (le guide pilier est déjà dans les pages utiles).
  const further = listArticles(locale)
    .filter((other) => other.key !== article.key && other.key !== PILLAR_KEY)
    .sort((a, b) => b.dateModified.localeCompare(a.dateModified))
    .slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <article className="lux-container pt-6 lg:pt-8">
        <div className="mx-auto max-w-[720px]">
          <header>
            <Breadcrumbs
              locale={locale}
              items={[
                { name: labels.home, path: '/' },
                { name: labels.blog, path: '/blog' },
                { name: article.h1 },
              ]}
            />
            <h1 className="t-h1-page mt-3">{resolveTokens(article.h1, tokens)}</h1>
            <p className="mt-3 text-sm text-cream-faint">
              {t('ui.updated').replace('{date}', updated)} · {t('ui.readingTime').replace('{count}', String(minutes))} ·{' '}
              {t('ui.byTeam')}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-cream">
              <RichText text={article.intro} locale={locale} tokens={tokens} />
            </p>
          </header>

          <div className="mt-8">
            <SeoToc locale={locale} sections={article.sections} tokens={tokens} />
          </div>

          <div className="mt-10 space-y-12">
            <SeoSections
              sections={article.sections}
              locale={locale}
              tokens={tokens}
              vehicles={[]}
              inlineCta={<InlineCta locale={locale} />}
            />
            {usefulLinks.length > 0 && (
              <aside aria-labelledby="pages-utiles" className="card px-5 py-4 sm:px-6">
                <h2 id="pages-utiles" className="t-h3">
                  {USEFUL_TITLE[locale]}
                </h2>
                <ul className="mt-2 divide-y divide-white/[0.06]">
                  {usefulLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group flex min-h-11 items-center justify-between gap-3 py-2.5 font-medium text-cream transition-colors hover:text-gold"
                      >
                        <span className="min-w-0">{link.label}</span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            <div className="cv-auto">
              <SeoFaq locale={locale} items={article.faq} tokens={tokens} />
            </div>
            {article.sources && article.sources.length > 0 && (
              <section className="cv-auto">
                <h2 className="t-h3">{labels.sources}</h2>
                <ul className="t-small mt-3 list-disc space-y-1.5 ps-5">
                  {article.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="t-link">
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <div className="mt-14 space-y-12">
          <RelatedCards
            title={t('ui.related')}
            items={further.map((other) => ({
              href: `/blog/${other.slug}`,
              label: other.h1,
              hint: t('ui.readingTime').replace('{count}', String(readingMinutes(other))),
            }))}
          />
          <RelatedLinks locale={locale} items={related} />
        </div>
      </article>
      <CtaBand locale={locale} minPrice={stats.minPrice} />
    </>
  );
}
