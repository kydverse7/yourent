import { Fragment, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import Link from '@/lib/i18n/LocaleLink';
import { formatPrice } from '@/lib/format';
import { t as tr, type Locale } from '@/lib/i18n/translations';
import type { FleetModel } from '@/lib/seo/fleet';
import { getRoutePath, type SeoRouteKey } from '@/lib/seo/routes';
import type { Block, FaqItem, Section } from '@/content/types';
import { Faq, RelatedCards } from '../ui/PageParts';
import { cardFromFleet, VehicleCard } from '../ui/VehicleCard';
import { SEO_LABELS } from './seoLabels';

export type TextTokens = {
  minPrice: number;
  maxPrice: number;
  fleetMin: number;
  vehicleCount: number;
  modelCount: number;
  prices: Record<string, number>;
  /** Facultatifs : absents des pages qui n'utilisent pas {long:...}, {caution:...} et {total:...}. */
  longPrices?: Record<string, number>;
  cautions?: Record<string, number>;
  /** Langue des montants formatés et du libellé « sur demande » des jetons (français par défaut). */
  locale?: Locale;
};

/**
 * « Sur demande » à la place d'un montant absent (modèle retiré, caution non saisie) : jamais « 0 DH » ni « DH » seul.
 * Majuscule en début de texte ou de phrase (cellule de tableau), minuscule au milieu d'une phrase.
 */
function onRequest(locale: Locale, before: string): string {
  const label = SEO_LABELS[locale].onRequest;
  return /(^|[.!?]\s+)$/.test(before) ? label : label.charAt(0).toLocaleLowerCase(locale) + label.slice(1);
}

/** Montant d'un jeton calculé, unité comprise dans la langue de la page (« 35 000 DH », « 35,000 MAD », « 35 000 درهم »). */
function priceToken(value: number | undefined, locale: Locale, before: string): string {
  return value && value > 0 ? formatPrice(value, locale) : onRequest(locale, before);
}

/**
 * Unité écrite dans le contenu après un {price:slug} (« DH par jour », « MAD/day », « درهم في اليوم ») :
 * retirée avec le jeton quand le tarif manque, pour ne pas laisser l'unité seule.
 */
const PRICE_UNIT_AFTER = /((?:[ \u00a0]*(?:DH|MAD|درهم[\u064bا]*)(?:\/(?:jour|day|يوم)| par jour| per day| في اليوم)?)?)/.source;

/**
 * Jetons calculés depuis la base, en plus des tarifs bruts. Ils portent leur unité : le contenu n'écrit
 * pas « DH », « MAD » ni « درهم » après eux.
 *   {long:slug}      tarif par jour au-delà de 10 jours d'un modèle (égal au tarif de 5 à 10 jours si le tarif réduit est suspendu)
 *   {caution:slug}   caution la plus basse renseignée pour le modèle
 *   {total:N:slug}   coût de N jours : N x tarif de 5 à 10 jours si N <= 10, N x tarif au-delà de 10 jours sinon
 * Les jetons historiques ({price:slug}, {minPrice}...) restent des nombres seuls, suivis de l'unité dans le contenu.
 */
export function resolveTokens(text: string, tokens: TextTokens): string {
  const locale = tokens.locale ?? 'fr';
  return text
    .replace(/\{long:([a-z0-9-]+)\}/g, (_, slug: string, offset: number, whole: string) =>
      priceToken(tokens.longPrices?.[slug] || tokens.prices[slug], locale, whole.slice(0, offset)),
    )
    .replace(/\{caution:([a-z0-9-]+)\}/g, (_, slug: string, offset: number, whole: string) =>
      priceToken(tokens.cautions?.[slug], locale, whole.slice(0, offset)),
    )
    .replace(/\{total:(\d+):([a-z0-9-]+)\}/g, (_, days: string, slug: string, offset: number, whole: string) => {
      const count = Number(days);
      const daily = count > 10 ? tokens.longPrices?.[slug] || tokens.prices[slug] : tokens.prices[slug];
      return priceToken(daily ? daily * count : undefined, locale, whole.slice(0, offset));
    })
    .replace(/\{minPrice\}/g, String(tokens.minPrice))
    .replace(/\{maxPrice\}/g, String(tokens.maxPrice))
    .replace(/\{fleetMin\}/g, String(tokens.fleetMin))
    .replace(/\{vehicleCount\}/g, String(tokens.vehicleCount))
    .replace(/\{modelCount\}/g, String(tokens.modelCount))
    .replace(
      new RegExp(`\\{price:([a-z0-9-]+)\\}${PRICE_UNIT_AFTER}`, 'g'),
      (_, slug: string, unit: string, offset: number, whole: string) => {
        const value = tokens.prices[slug];
        return value && value > 0 ? `${value}${unit}` : onRequest(locale, whole.slice(0, offset));
      },
    );
}

/** Retire la mise en forme, pour les données structurées. */
export function plainText(text: string, tokens: TextTokens): string {
  return resolveTokens(text, tokens)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '');
}

/** Ancre d'un titre de section : lettres et chiffres, sans accents. */
export function sectionId(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'section';
}

/** Affiche un texte avec ses liens [libellé](cible) et son gras **texte**. Liens soulignés (D16). */
export function RichText({ text, locale, tokens }: { text: string; locale: Locale; tokens: TextTokens }) {
  const resolved = resolveTokens(text, tokens);
  const parts = resolved.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, index) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, target] = link;
          const routePath = target.startsWith('route:') ? getRoutePath(target.slice(6) as SeoRouteKey, locale) : target;
          // Page absente dans cette langue : on garde le texte, sans lien cassé.
          if (!routePath) return <span key={index}>{label}</span>;
          if (/^https?:/.test(routePath)) {
            return (
              <a key={index} href={routePath} target="_blank" rel="noopener noreferrer" className="t-link">
                {label}
              </a>
            );
          }
          return (
            <Link key={index} href={routePath} className="t-link">
              {label}
            </Link>
          );
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={index} className="font-semibold text-cream">{bold[1]}</strong>;
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

/** Grille de cartes compactes (2 colonnes dès 360 px). */
export function VehicleCards({
  locale,
  vehicles,
  headingLevel = 'h3',
}: {
  locale: Locale;
  vehicles: FleetModel[];
  headingLevel?: 'h2' | 'h3' | 'p';
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {vehicles.map((vehicle) => (
        <li key={vehicle.slug}>
          <VehicleCard
            vehicle={cardFromFleet(vehicle)}
            locale={locale}
            variant="compact"
            headingLevel={headingLevel}
            sizes="(min-width: 1280px) 280px, (min-width: 1024px) 30vw, 46vw"
          />
        </li>
      ))}
    </ul>
  );
}

/* Tableaux en pleine largeur, sans largeur minimale : ils tiennent à 390 px, le texte revient à la ligne. */
const TABLE_HEAD = 'bg-white/[0.04] text-xs uppercase tracking-[0.04em] text-cream-muted sm:tracking-[0.08em]';
const TABLE_HEAD_CELL = 'px-2 py-3 text-start align-bottom font-semibold sm:px-4';
const TABLE_CELL = 'px-2 py-3 align-top sm:px-4';

function PricingTable({ locale, vehicles }: { locale: Locale; vehicles: FleetModel[] }) {
  const labels = SEO_LABELS[locale];
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
        <table className="w-full text-start text-sm sm:text-[0.9375rem]">
          <thead className={TABLE_HEAD}>
            <tr>
              <th scope="col" className={TABLE_HEAD_CELL}>{labels.pricingModel}</th>
              <th scope="col" className={TABLE_HEAD_CELL}>{labels.pricingShort}</th>
              <th scope="col" className={TABLE_HEAD_CELL}>{labels.pricingLong}</th>
              <th scope="col" className={TABLE_HEAD_CELL}>{labels.pricingDeposit}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.slug}>
                <td className={`${TABLE_CELL} font-medium text-cream`}>
                  <Link href={`/catalogue/${vehicle.slug}`} className="t-link text-cream">
                    <bdi>
                      {vehicle.marque} {vehicle.modele}
                    </bdi>
                  </Link>
                </td>
                <td className={`${TABLE_CELL} whitespace-nowrap text-cream-muted`}>
                  <bdi>{formatPrice(vehicle.minTarif, locale)}</bdi>
                </td>
                <td className={`${TABLE_CELL} whitespace-nowrap text-cream-muted`}>
                  <bdi>{formatPrice(vehicle.minTarifLong, locale)}</bdi>
                </td>
                <td className={`${TABLE_CELL} text-cream-muted`}>
                  {vehicle.minCaution > 0 ? (
                    <bdi className="whitespace-nowrap">{formatPrice(vehicle.minCaution, locale)}</bdi>
                  ) : (
                    labels.onRequest
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-cream-faint">{labels.pricingNote}</p>
    </div>
  );
}

function BlockView({
  block,
  locale,
  tokens,
  vehicles,
}: {
  block: Block;
  locale: Locale;
  tokens: TextTokens;
  vehicles: FleetModel[];
}) {
  switch (block.type) {
    case 'p':
      return (
        <p className="t-body prose-col">
          <RichText text={block.text} locale={locale} tokens={tokens} />
        </p>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag className={`t-body prose-col space-y-2 ps-5 ${block.ordered ? 'list-decimal' : 'list-disc'} marker:text-gold`}>
          {block.items.map((item, index) => (
            <li key={index}>
              <RichText text={item} locale={locale} tokens={tokens} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
          <table className="w-full text-sm sm:text-[0.9375rem]">
            <thead className={TABLE_HEAD}>
              <tr>
                {block.head.map((cell, index) => (
                  <th key={index} scope="col" className={TABLE_HEAD_CELL}>{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className={`${TABLE_CELL} text-cream-muted`}>
                      <RichText text={cell} locale={locale} tokens={tokens} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'pricing':
      return vehicles.length > 0 ? <PricingTable locale={locale} vehicles={vehicles} /> : null;
    case 'vehicles':
      return vehicles.length > 0 ? <VehicleCards locale={locale} vehicles={vehicles} /> : null;
    default:
      return null;
  }
}

/**
 * Sections H2 d'une page de contenu : un `id` par H2 (sommaire), encart d'action après la 2e section
 * puis toutes les 4 sections, rendu différé à partir de la 3e (le texte reste dans le HTML).
 */
export function SeoSections({
  sections,
  locale,
  tokens,
  vehicles,
  inlineCta,
}: {
  sections: Section[];
  locale: Locale;
  tokens: TextTokens;
  vehicles: FleetModel[];
  inlineCta?: ReactNode;
}) {
  return (
    <>
      {sections.map((section, index) => {
        const title = resolveTokens(section.h2, tokens);
        const showCta = inlineCta && (index === 1 || (index > 1 && (index - 1) % 4 === 0)) && index < sections.length - 1;
        return (
          <Fragment key={section.h2}>
            <section className={`scroll-mt-24 space-y-4 ${index >= 2 ? 'cv-auto' : ''}`} id={sectionId(title)}>
              <h2 className="t-h2 prose-col rv-clip">{title}</h2>
              {section.blocks.map((block, blockIndex) => (
                <BlockView key={blockIndex} block={block} locale={locale} tokens={tokens} vehicles={vehicles} />
              ))}
            </section>
            {showCta && inlineCta}
          </Fragment>
        );
      })}
    </>
  );
}

/** Sommaire des H2 : dépliant en mobile, colonne collante à partir de 1280 px. */
export function SeoToc({ locale, sections, tokens }: { locale: Locale; sections: Section[]; tokens: TextTokens }) {
  if (sections.length < 3) return null;
  const items = sections.map((section) => {
    const title = resolveTokens(section.h2, tokens);
    return { id: sectionId(title), title };
  });
  const list = (
    <ol className="space-y-1">
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className="block py-1.5 text-[0.9375rem] leading-snug text-cream-muted transition-colors hover:text-gold">
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="card group xl:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold text-cream [&::-webkit-details-marker]:hidden">
          {tr(locale, 'ui.toc')}
          <ChevronDown className="h-4 w-4 shrink-0 text-gold transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <nav aria-label={tr(locale, 'ui.toc')} className="px-4 pb-3">
          {list}
        </nav>
      </details>
      <nav aria-label={tr(locale, 'ui.toc')} className="hidden xl:sticky xl:top-28 xl:block">
        <p className="t-label mb-2">{tr(locale, 'ui.toc')}</p>
        {list}
      </nav>
    </>
  );
}

/** Questions visibles dans le HTML : la première ouverte, les réponses toujours rendues même repliées. */
export function SeoFaq({ locale, items, tokens }: { locale: Locale; items: FaqItem[]; tokens: TextTokens }) {
  if (items.length === 0) return null;
  return (
    <Faq
      title={SEO_LABELS[locale].faqTitle}
      headingId="faq"
      items={items.map((item) => ({
        q: resolveTokens(item.q, tokens),
        a: <RichText text={item.a} locale={locale} tokens={tokens} />,
      }))}
    />
  );
}

export function RelatedLinks({
  locale,
  items,
  title,
}: {
  locale: Locale;
  items: { key: SeoRouteKey; label: string }[];
  title?: string;
}) {
  const links = items.flatMap((item) => {
    const href = getRoutePath(item.key, locale);
    return href ? [{ href, label: item.label }] : [];
  });
  return <RelatedCards title={title ?? SEO_LABELS[locale].relatedTitle} items={links} />;
}
