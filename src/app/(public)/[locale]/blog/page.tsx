import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { listArticles, type LocalizedArticle } from '@/content/blog';
import Link from '@/lib/i18n/LocaleLink';
import { isLocale, localePath } from '@/lib/i18n/routing';
import { t as tr, type Locale } from '@/lib/i18n/translations';
import { getBlogIndexPaths } from '@/lib/seo/blogRoutes';
import { getFleetStats } from '@/lib/seo/fleet';
import { breadcrumbNode, businessNode, jsonLdString, WEBSITE_ID, websiteNode } from '@/lib/seo/jsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/site';
import { SEO_LABELS } from '../_components/seo/seoLabels';
import { CtaBand, PageHeader } from '../_components/ui/PageParts';
import { formatArticleDate, readingMinutes } from './blogMeta';

type Props = { params: Promise<{ locale: string }> };

/**
 * Titre et description de la liste des articles. Le français garde les siens ; l'anglais et l'arabe
 * reprennent le titre et l'introduction affichés (SEO_LABELS), à affiner au premier article publié.
 */
function indexMeta(locale: Locale): { title: string; description: string } {
  if (locale === 'fr') {
    return {
      title: 'Blog location de voiture à Casablanca : conseils | Yourent',
      description:
        'Prix de location à Casablanca, caution, permis étranger, péages, conduite au Maroc, guide de l’aéroport Mohammed V : les conseils de Yourent.',
    };
  }
  return { title: `${SEO_LABELS[locale].blogTitle} | Yourent`, description: SEO_LABELS[locale].blogIntro };
}

/*
 * Une langue sans aucun article publié (anglais et arabe tant que leurs traductions sont en brouillon) :
 * /en/blog et /ar/blog redirigent, temporairement, vers le blog français. Ni hreflang ni sitemap ne les
 * annoncent. Dès qu'un article est publié dans la langue, sa liste s'affiche ici, sans autre changement.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale) || listArticles(locale).length === 0) return {};
  return buildMetadata({ locale, paths: getBlogIndexPaths(), ...indexMeta(locale) });
}

export default async function BlogIndexPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const published = listArticles(locale);
  if (published.length === 0) redirect('/blog');

  const labels = SEO_LABELS[locale];
  const t = (key: string) => tr(locale, key);
  const stats = await getFleetStats();

  // Le plus récemment mis à jour en tête, mis en avant.
  const articles = [...published].sort((a, b) => b.dateModified.localeCompare(a.dateModified));
  const [featured, ...rest] = articles;
  const meta = (article: LocalizedArticle) =>
    `${t('ui.updated').replace('{date}', formatArticleDate(article.dateModified, locale))} · ${t('ui.readingTime').replace('{count}', String(readingMinutes(article)))}`;

  const blogUrl = absoluteUrl(localePath(locale, '/blog'));
  const jsonLd = jsonLdString([
    websiteNode(locale),
    businessNode(locale, stats),
    {
      '@type': ['Blog', 'CollectionPage'],
      '@id': `${blogUrl}#blog`,
      url: blogUrl,
      name: labels.blogTitle,
      description: labels.blogIntro,
      inLanguage: locale,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: articles.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl(localePath(locale, `/blog/${article.slug}`)),
          name: article.h1,
        })),
      },
    },
    breadcrumbNode(
      locale,
      [
        { name: labels.home, path: '/' },
        { name: labels.blog, path: '/blog' },
      ],
      '/blog',
    ),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="lux-container pt-6 lg:pt-8">
        <PageHeader
          locale={locale}
          crumbs={[{ name: labels.home, path: '/' }, { name: labels.blog }]}
          eyebrow={labels.blog}
          title={labels.blogTitle}
          intro={labels.blogIntro}
        />

        {featured && (
          <article className="card lift relative mt-10 border-gold/30 p-6 md:p-8">
            <p className="t-label text-gold">{t('ui.latest')}</p>
            <h2 className="t-h2 prose-col mt-2">
              <Link href={`/blog/${featured.slug}`} className="after:absolute after:inset-0 after:content-['']">
                {featured.h1}
              </Link>
            </h2>
            <p className="t-body prose-col mt-3">{featured.excerpt}</p>
            <p className="mt-4 text-sm text-cream-faint">{meta(featured)}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-gold-light">
              {labels.readMore} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </span>
          </article>
        )}

        <ul className="rv-group mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <li key={article.slug}>
              <article className="card lift relative flex h-full flex-col p-5">
                <h2 className="font-display text-[1.5rem] leading-[1.15] text-cream">
                  <Link href={`/blog/${article.slug}`} className="after:absolute after:inset-0 after:content-['']">
                    {article.h1}
                  </Link>
                </h2>
                <p className="t-small mt-2 flex-1">{article.excerpt}</p>
                <p className="mt-4 text-sm text-cream-faint">{meta(article)}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <CtaBand locale={locale} minPrice={stats.minPrice} />
    </>
  );
}
