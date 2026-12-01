import { describe, expect, it, vi } from 'vitest';
import { articleVersions, findLocalizedArticle, getArticlePaths, listArticles } from '@/content/blog';
import type { ArticleTranslation } from '@/content/types';
import { localePath } from '@/lib/i18n/routing';
import type { Locale } from '@/lib/i18n/translations';
import { buildAlternates } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/site';
import sitemap from '@/app/sitemap';

/*
 * Simulation d'une publication, indépendante des brouillons réels : seule la traduction anglaise de
 * l'article sur la caution est publiée (et remplie) ; toute autre traduction reste absente. On vérifie
 * ce que la publication change, et ce qu'elle ne change pas (aucun hreflang vers l'arabe, autres articles intacts).
 */
const KEY = 'caution-location-voiture-maroc';
const EN_SLUG = 'car-rental-deposit-morocco';

vi.mock('@/lib/seo/fleet', () => ({ getFleetModels: async () => [{ slug: 'modele-test' }] }));

vi.mock('@/lib/seo/blogRoutes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/seo/blogRoutes')>();
  return {
    ...actual,
    getBlogSlug: (key: string, locale: Locale) => {
      if (locale === 'fr') return key;
      return key === KEY && locale === 'en' ? actual.getReservedBlogSlug(key, locale) : undefined;
    },
    getBlogIndexPaths: () => ({ fr: '/blog', en: '/blog' }),
  };
});

vi.mock('@/content/blog/en/caution-location-voiture-maroc', () => {
  const article: ArticleTranslation = {
    metaTitle: 'Car rental deposit in Morocco: how it works | Yourent',
    metaDescription: 'How the deposit works when renting a car in Morocco.',
    h1: 'Car rental deposit in Morocco: how it works',
    intro: 'Intro.',
    excerpt: 'Excerpt.',
    datePublished: '2026-12-10',
    dateModified: '2026-12-12',
    sections: [],
    faq: [],
    related: ['conditions'],
  };
  return { default: article };
});

const url = (locale: Locale, path: string) => absoluteUrl(localePath(locale, path));

describe('blog : une traduction publiée', () => {
  it('est listée et servie dans sa langue, avec son adresse traduite', () => {
    expect(listArticles('en').map((article) => article.slug)).toEqual([EN_SLUG]);
    expect(findLocalizedArticle('en', EN_SLUG)?.key).toBe(KEY);
    expect(findLocalizedArticle('en', KEY)).toBeUndefined();
    expect(listArticles('ar')).toEqual([]);
  });

  it('a des hreflang réciproques avec le français seulement, x-default en français', () => {
    expect(Object.keys(articleVersions(KEY))).toEqual(['fr', 'en']);
    const expected = {
      fr: url('fr', `/blog/${KEY}`),
      en: url('en', `/blog/${EN_SLUG}`),
      'x-default': url('fr', `/blog/${KEY}`),
    };
    const fromFr = buildAlternates('fr', getArticlePaths(KEY));
    const fromEn = buildAlternates('en', getArticlePaths(KEY));
    expect(fromFr.languages).toEqual(expected);
    expect(fromEn.languages).toEqual(expected);
    expect(fromFr.canonical).toBe(url('fr', `/blog/${KEY}`));
    expect(fromEn.canonical).toBe(url('en', `/blog/${EN_SLUG}`));
  });

  it('entre au sitemap avec sa propre date, sans toucher aux autres articles', async () => {
    const entries = await sitemap();
    const en = entries.find((entry) => entry.url === url('en', `/blog/${EN_SLUG}`));
    const fr = entries.find((entry) => entry.url === url('fr', `/blog/${KEY}`));
    expect(en?.lastModified).toEqual(new Date('2026-12-12'));
    expect(Object.keys(en?.alternates?.languages ?? {})).toEqual(['fr', 'en', 'x-default']);
    expect(Object.keys(fr?.alternates?.languages ?? {})).toEqual(['fr', 'en', 'x-default']);

    const index = entries.find((entry) => entry.url === url('en', '/blog'));
    expect(index?.lastModified).toEqual(new Date('2026-12-12'));
    expect(entries.some((entry) => entry.url.startsWith(url('ar', '/blog')))).toBe(false);

    const other = entries.find((entry) => entry.url === url('fr', '/blog/prix-location-voiture-casablanca'));
    expect(Object.keys(other?.alternates?.languages ?? {})).toEqual(['fr', 'x-default']);
  });
});
