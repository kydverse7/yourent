import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ARTICLES, findArticle } from '@/content/blog';
import { loadPageContent } from '@/content/pages';
import Link from '@/lib/i18n/LocaleLink';
import { getFleetModels, getFleetStats } from '@/lib/seo/fleet';
import { t as tr } from '@/lib/i18n/translations';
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

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ locale: 'fr', slug: article.slug }));
}

/* ── Bloc « Pages utiles » : 2 ou 3 pages commerciales et le guide pilier ── */

const PILLAR_SLUG = 'louer-voiture-casablanca-guide';
const PILLAR_LABEL = 'Le guide complet pour louer une voiture à Casablanca';
/** Pages d'information : elles restent dans « À voir aussi », en bas de l'article. */
const INFO_PAGES = new Set<SeoRouteKey>(['tarifs', 'conditions', 'faq', 'a-propos', 'contact', 'agence-vs-international']);
/** Pages commerciales proposées quand l'article en cite moins de deux. */
const FALLBACK_PAGES: SeoRouteKey[] = ['aeroport', 'luxe'];

/** Les pages commerciales citées par l'article (trois au plus), complétées si besoin. */
function pickUsefulPages(related: SeoRouteKey[]): SeoRouteKey[] {
  const keys = related.filter((key) => !INFO_PAGES.has(key) && getRoutePath(key, 'fr')).slice(0, 3);
  for (const key of FALLBACK_PAGES) {
    if (keys.length < 2 && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

/** Libellé court de chaque page (celui du fil d'Ariane) ; une page sans contenu est écartée. */
async function withLabels(keys: SeoRouteKey[]): Promise<{ key: SeoRouteKey; label: string }[]> {
  const items = await Promise.all(
    keys.map(async (key) => {
      const content = (await loadPageContent(key))?.fr;
      return content ? { key, label: content.breadcrumb } : null;
    }),
  );
  return items.filter((item): item is { key: SeoRouteKey; label: string } => item !== null);
}

async function getTokens(): Promise<TextTokens> {
  const [models, stats] = await Promise.all([getFleetModels(), getFleetStats()]);
  return {
    minPrice: stats.minPrice,
    maxPrice: stats.maxPrice,
    fleetMin: stats.minPrice,
    vehicleCount: stats.vehicleCount,
    modelCount: stats.modelCount,
    prices: Object.fromEntries(models.map((model) => [model.slug, model.minTarif])),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = locale === 'fr' ? findArticle(slug) : undefined;
  if (!article) return {};
  const tokens = await getTokens();
  return buildMetadata({
    locale: 'fr',
    paths: { fr: `/blog/${article.slug}` },
    title: resolveTokens(article.metaTitle, tokens),
    description: resolveTokens(article.metaDescription, tokens),
    type: 'article',
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  const article = locale === 'fr' ? findArticle(slug) : undefined;
  if (!article) notFound();

  const labels = SEO_LABELS.fr;
  const path = `/blog/${article.slug}`;
  const usefulKeys = pickUsefulPages(article.related);
  const [tokens, stats, useful, related] = await Promise.all([
    getTokens(),
    getFleetStats(),
    withLabels(usefulKeys),
    // « À voir aussi » : le reste des pages liées, sans répéter les pages utiles.
    withLabels(article.related.filter((key) => !usefulKeys.includes(key))),
  ]);
  const usefulLinks = [
    ...useful.flatMap(({ key, label }) => {
      const href = getRoutePath(key, 'fr');
      return href ? [{ href, label }] : [];
    }),
    ...(useful.length < 3 ? [{ href: '/catalogue', label: tr('fr', 'footer.link.catalogue') }] : []),
    ...(article.slug !== PILLAR_SLUG && findArticle(PILLAR_SLUG)
      ? [{ href: `/blog/${PILLAR_SLUG}`, label: PILLAR_LABEL }]
      : []),
  ];

  const faq = article.faq.map((item) => ({ q: plainText(item.q, tokens), a: plainText(item.a, tokens) }));
  const jsonLd = jsonLdString([
    websiteNode('fr'),
    businessNode('fr', stats),
    {
      '@type': 'Article',
      '@id': `${absoluteUrl(path)}#article`,
      headline: plainText(article.h1, tokens),
      description: plainText(article.metaDescription, tokens),
      image: absoluteUrl('/image-casablanca.jpg'),
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: 'fr',
      isPartOf: { '@id': WEBSITE_ID },
      mainEntityOfPage: absoluteUrl(path),
      author: { '@id': BUSINESS_ID },
      publisher: { '@id': BUSINESS_ID },
    },
    breadcrumbNode(
      'fr',
      [
        { name: labels.home, path: '/' },
        { name: labels.blog, path: '/blog' },
        { name: article.h1, path },
      ],
      path,
    ),
    ...(faq.length > 0 ? [faqNode('fr', faq, path)] : []),
  ]);

  const updated = formatArticleDate(article.dateModified);
  const minutes = readingMinutes(article);
  // « À lire aussi » : trois autres articles, les plus récemment mis à jour (le guide pilier est déjà dans les pages utiles).
  const further = ARTICLES.filter((other) => other.slug !== article.slug && other.slug !== PILLAR_SLUG)
    .sort((a, b) => b.dateModified.localeCompare(a.dateModified))
    .slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <article className="lux-container pt-6 lg:pt-8">
        <div className="mx-auto max-w-[720px]">
          <header>
            <Breadcrumbs
              locale="fr"
              items={[
                { name: labels.home, path: '/' },
                { name: labels.blog, path: '/blog' },
                { name: article.h1 },
              ]}
            />
            <h1 className="t-h1-page mt-3">{resolveTokens(article.h1, tokens)}</h1>
            <p className="mt-3 text-sm text-cream-faint">
              {tr('fr', 'ui.updated').replace('{date}', updated)} · {tr('fr', 'ui.readingTime').replace('{count}', String(minutes))} ·{' '}
              {tr('fr', 'ui.byTeam')}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-cream">
              <RichText text={article.intro} locale="fr" tokens={tokens} />
            </p>
          </header>

          <div className="mt-8">
            <SeoToc locale="fr" sections={article.sections} tokens={tokens} />
          </div>

          <div className="mt-10 space-y-12">
            <SeoSections
              sections={article.sections}
              locale="fr"
              tokens={tokens}
              vehicles={[]}
              inlineCta={<InlineCta locale="fr" />}
            />
            {usefulLinks.length > 0 && (
              <aside aria-labelledby="pages-utiles" className="card px-5 py-4 sm:px-6">
                <h2 id="pages-utiles" className="t-h3">
                  Pages utiles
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
                          className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            <div className="cv-auto">
              <SeoFaq locale="fr" items={article.faq} tokens={tokens} />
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
            title={tr('fr', 'ui.related')}
            items={further.map((other) => ({
              href: `/blog/${other.slug}`,
              label: other.h1,
              hint: tr('fr', 'ui.readingTime').replace('{count}', String(readingMinutes(other))),
            }))}
          />
          <RelatedLinks locale="fr" items={related} />
        </div>
      </article>
      <CtaBand locale="fr" minPrice={stats.minPrice} />
    </>
  );
}
