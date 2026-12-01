import { describe, expect, it, vi } from 'vitest';
import { ARTICLES, articleVersions, getArticlePaths, listArticles } from '@/content/blog';
import { loadPageContent } from '@/content/pages';
import { alternatePathname, LOCALES, localePath } from '@/lib/i18n/routing';
import type { Locale } from '@/lib/i18n/translations';
import {
  blogHasLocale,
  findBlogKey,
  getBlogArticlePaths,
  getBlogIndexPaths,
  getReservedBlogSlug,
  isBlogDraft,
  TRANSLATED_ARTICLE_KEYS,
} from '@/lib/seo/blogRoutes';
import { buildAlternates } from '@/lib/seo/metadata';
import {
  allSeoParams,
  findRouteBySlug,
  getReservedRoutePaths,
  getRoutePath,
  getRoutePaths,
  isDraft,
  SEO_ROUTE_KEYS,
} from '@/lib/seo/routes';
import { absoluteUrl } from '@/lib/site';
import sitemap from '@/app/sitemap';

/* Le sitemap lit la flotte en base : un modèle fictif suffit ici. */
vi.mock('@/lib/seo/fleet', () => ({ getFleetModels: async () => [{ slug: 'modele-test' }] }));

/** Une page en brouillon dans une langue, et une page entièrement publiée, tirées du registre. */
const DRAFT_PAIRS = SEO_ROUTE_KEYS.flatMap((key) =>
  LOCALES.filter((locale) => isDraft(key, locale)).map((locale) => ({ key, locale })),
);
const TODO = /\bTODO\b/;

const url = (locale: Locale, path: string) => absoluteUrl(localePath(locale, path));

/*
 * Ces tests ne figent pas la liste des brouillons : ils restent vrais à chaque publication.
 * Ils échouent si une langue est publiée sans texte, ou avec un « TODO » restant.
 */
describe('pages SEO en brouillon', () => {
  it('n’ont ni route servie ni lien, et le sélecteur de langue renvoie vers l’accueil', () => {
    for (const { key, locale } of DRAFT_PAIRS) {
      const reserved = getReservedRoutePaths(key)[locale];
      expect(reserved, `${key}/${locale}`).toBeTruthy();
      expect(getRoutePath(key, locale), `${key}/${locale}`).toBeUndefined();
      expect(findRouteBySlug(locale, (reserved as string).slice(1))).toBeUndefined();
      expect(allSeoParams()).not.toContainEqual({ locale, seoSlug: (reserved as string).slice(1) });
      const fr = getRoutePath(key, 'fr') as string;
      expect(alternatePathname(fr, locale)).toBe(localePath(locale, '/'));
    }
  });

  it('n’apparaissent pas dans les hreflang de leur page', () => {
    for (const { key, locale } of DRAFT_PAIRS) {
      const alternates = buildAlternates('fr', getRoutePaths(key));
      const languages = alternates.languages as Record<string, string>;
      expect(languages[locale], `${key}/${locale}`).toBeUndefined();
      expect(Object.values(languages)).not.toContain(url(locale, getReservedRoutePaths(key)[locale] as string));
    }
  });

  it('chaque page annonce exactement ses langues publiées, plus x-default', () => {
    for (const key of SEO_ROUTE_KEYS) {
      const published = LOCALES.filter((locale) => !isDraft(key, locale) && getReservedRoutePaths(key)[locale]);
      for (const locale of published) {
        const languages = buildAlternates(locale, getRoutePaths(key)).languages ?? {};
        expect(Object.keys(languages), `${key}/${locale}`).toEqual([...published, 'x-default']);
      }
    }
  });

  it('ne sont pas chargées par loadPageContent, sauf à la demande explicite', async () => {
    for (const { key, locale } of DRAFT_PAIRS) {
      expect((await loadPageContent(key))?.[locale], `${key}/${locale}`).toBeUndefined();
      expect((await loadPageContent(key, { includeDrafts: true }))?.[locale], `${key}/${locale}`).toBeDefined();
    }
  });

  it('n’apparaissent pas dans le sitemap, ni comme adresse ni comme hreflang', async () => {
    const entries = await sitemap();
    const listed = new Set(entries.map((entry) => entry.url));
    const announced = new Set(
      entries.flatMap((entry) => Object.values((entry.alternates?.languages ?? {}) as Record<string, string>)),
    );
    for (const { key, locale } of DRAFT_PAIRS) {
      const draftUrl = url(locale, getReservedRoutePaths(key)[locale] as string);
      expect(listed.has(draftUrl), draftUrl).toBe(false);
      expect(announced.has(draftUrl), draftUrl).toBe(false);
      // La version française de la page reste publiée.
      if (!isDraft(key, 'fr')) expect(listed.has(url('fr', getRoutePath(key, 'fr') as string)), key).toBe(true);
    }
  });
});

describe('cohérence du registre et des contenus', () => {
  it('chaque langue publiée a son contenu, sans « TODO »', async () => {
    for (const key of SEO_ROUTE_KEYS) {
      const content = await loadPageContent(key);
      for (const locale of Object.keys(getRoutePaths(key)) as Locale[]) {
        const page = content?.[locale];
        expect(page, `${key}/${locale} publiée sans contenu`).toBeDefined();
        expect(JSON.stringify(page), `${key}/${locale} publiée avec un TODO`).not.toMatch(TODO);
      }
    }
  });

  it('chaque brouillon a son squelette enregistré dans l’index des contenus', async () => {
    for (const { key, locale } of DRAFT_PAIRS) {
      const page = (await loadPageContent(key, { includeDrafts: true }))?.[locale];
      expect(page, `${key}/${locale} : squelette absent de src/content/pages/index.ts`).toBeDefined();
    }
  });

  it('aucune adresse réservée n’est en double dans une langue, brouillons compris', () => {
    for (const locale of LOCALES) {
      const paths = SEO_ROUTE_KEYS.flatMap((key) => getReservedRoutePaths(key)[locale] ?? []);
      expect(new Set(paths).size, locale).toBe(paths.length);
    }
  });
});

describe('blog : traductions', () => {
  it('un article sans traduction n’annonce que le français (hreflang et x-default)', () => {
    for (const article of ARTICLES) {
      if (TRANSLATED_ARTICLE_KEYS.includes(article.slug)) continue;
      expect(getArticlePaths(article.slug)).toEqual({ fr: `/blog/${article.slug}` });
      const alternates = buildAlternates('fr', getArticlePaths(article.slug));
      expect(alternates.canonical).toBe(url('fr', `/blog/${article.slug}`));
      expect(alternates.languages).toEqual({
        fr: url('fr', `/blog/${article.slug}`),
        'x-default': url('fr', `/blog/${article.slug}`),
      });
    }
  });

  it('une traduction en brouillon n’existe nulle part : ni hreflang, ni liste, ni route, ni sélecteur', () => {
    for (const key of TRANSLATED_ARTICLE_KEYS) {
      for (const locale of ['en', 'ar'] as const) {
        if (!isBlogDraft(key, locale)) continue;
        const slug = getReservedBlogSlug(key, locale) as string;
        expect(getArticlePaths(key)[locale]).toBeUndefined();
        expect(getBlogArticlePaths(key)[locale]).toBeUndefined();
        expect(articleVersions(key)[locale]).toBeUndefined();
        expect(listArticles(locale).some((article) => article.key === key)).toBe(false);
        expect(findBlogKey(locale, slug)).toBeUndefined();
        expect(alternatePathname(`/blog/${key}`, locale)).toBe(localePath(locale, '/'));
        const languages = buildAlternates('fr', getArticlePaths(key)).languages as Record<string, string>;
        expect(Object.keys(languages)).toEqual(['fr', 'x-default']);
      }
    }
  });

  it('une langue sans article publié n’a pas de liste du blog', () => {
    for (const locale of ['en', 'ar'] as const) {
      if (listArticles(locale).length > 0) continue;
      expect(blogHasLocale(locale)).toBe(false);
      expect(getBlogIndexPaths()[locale]).toBeUndefined();
      expect(alternatePathname('/blog', locale)).toBe(localePath(locale, '/'));
    }
    expect(getBlogIndexPaths().fr).toBe('/blog');
  });

  it('le sitemap garde les articles français tels quels et n’y ajoute aucune traduction en brouillon', async () => {
    const entries = await sitemap();
    const blogEntries = entries.filter((entry) => entry.url.includes('/blog'));
    const published = LOCALES.reduce((total, locale) => total + listArticles(locale).length, 0);
    expect(blogEntries).toHaveLength(Object.keys(getBlogIndexPaths()).length + published);
    for (const article of ARTICLES) {
      const entry = entries.find((item) => item.url === url('fr', `/blog/${article.slug}`));
      expect(entry, article.slug).toBeDefined();
      expect(entry?.lastModified).toEqual(new Date(article.dateModified));
    }
  });

  it('chaque traduction réservée a son fichier, et une traduction publiée n’a plus de « TODO »', () => {
    for (const key of TRANSLATED_ARTICLE_KEYS) {
      expect(ARTICLES.some((article) => article.slug === key), `${key} : pas d'article français`).toBe(true);
      for (const locale of ['en', 'ar'] as const) {
        if (!getReservedBlogSlug(key, locale)) continue;
        const draft = listArticles(locale, { includeDrafts: true }).find((article) => article.key === key);
        expect(draft, `${key}/${locale} : fichier absent de src/content/blog/index.ts`).toBeDefined();
        if (!isBlogDraft(key, locale)) {
          expect(JSON.stringify(draft), `${key}/${locale} publiée avec un TODO`).not.toMatch(TODO);
          expect(draft?.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }
      }
    }
  });

  it('aucune adresse traduite n’est en double dans une langue', () => {
    for (const locale of ['en', 'ar'] as const) {
      const slugs = TRANSLATED_ARTICLE_KEYS.flatMap((key) => getReservedBlogSlug(key, locale) ?? []);
      expect(new Set(slugs).size, locale).toBe(slugs.length);
    }
  });
});
