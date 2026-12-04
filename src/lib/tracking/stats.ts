import type { ISiteVisit } from '@/models/SiteVisit';
import { VISIT_RETENTION_DAYS } from './ingest';
import { stripLocale, vehicleSlugOf, type SourceKey } from './shared';

/**
 * Statistiques du site public : périodes, segments, pipeline d'agrégation MongoDB et mise en forme des résultats.
 * Tout est pur (sans accès à la base) pour être testé sur des données en mémoire.
 */

/**
 * Heure du Maroc : GMT (UTC+0) toute l'année depuis le 20 septembre 2026, sans changement d'heure.
 * On fixe UTC plutôt que « Africa/Casablanca » : selon la version de leurs données de fuseaux, Node, MongoDB
 * et les navigateurs appliquent encore l'ancien UTC+1, ce qui décalait les heures et la coupure des journées.
 * Les visites conservées (90 jours, mesure lancée le 26/11/2026) sont toutes postérieures au changement.
 */
export const STATS_TIMEZONE = 'UTC';

/* ───────────────────────── Périodes ───────────────────────── */

export const PERIOD_KEYS = ['today', 'yesterday', '7', '30', '90', 'custom'] as const;
export type PeriodKey = (typeof PERIOD_KEYS)[number];

/** Périodes proposées en pastilles ; « custom » a son propre sélecteur de dates. */
export const PRESET_PERIODS = ['today', 'yesterday', '7', '30', '90'] as const satisfies readonly PeriodKey[];

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  today: "Aujourd'hui",
  yesterday: 'Hier',
  '7': '7 jours',
  '30': '30 jours',
  '90': '90 jours',
  custom: 'Dates choisies',
};

export function parsePeriod(value: string | string[] | undefined): PeriodKey {
  const raw = Array.isArray(value) ? value[0] : value;
  return (PERIOD_KEYS as readonly string[]).includes(raw ?? '') ? (raw as PeriodKey) : '7';
}

interface ZonedParts {
  y: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  s: number;
}

function zonedParts(date: Date, timeZone = STATS_TIMEZONE): ZonedParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour') % 24, mi: get('minute'), s: get('second') };
}

/** Décalage du fuseau à un instant donné (ms à ajouter à l'heure UTC). */
function zoneOffset(date: Date, timeZone = STATS_TIMEZONE): number {
  const p = zonedParts(date, timeZone);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(date.getTime() / 1000) * 1000;
}

/** Jour calendaire (AAAA-MM-JJ) d'un instant, à l'heure du Maroc. */
export function dayKey(date: Date, timeZone = STATS_TIMEZONE): string {
  const p = zonedParts(date, timeZone);
  return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}

/** Minuit (heure du Maroc) du jour donné, en instant UTC. */
export function startOfDay(key: string, timeZone = STATS_TIMEZONE): Date {
  const [y, m, d] = key.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d);
  const first = guess - zoneOffset(new Date(guess), timeZone);
  /* Changement d'heure dans la nuit : on recale avec le décalage en vigueur à l'instant trouvé. */
  return new Date(guess - zoneOffset(new Date(first), timeZone));
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Nombre de jours calendaires de `first` à `last` inclus. */
function daysBetween(first: string, last: string): number {
  const [y1, m1, d1] = first.split('-').map(Number);
  const [y2, m2, d2] = last.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000) + 1;
}

const hourBuckets = (count: number) => Array.from({ length: count }, (_, h) => String(h).padStart(2, '0'));
const dayBuckets = (first: string, count: number) => Array.from({ length: count }, (_, i) => addDays(first, i));

const dayShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const asUtcDate = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

/** « lundi 1 décembre » ou « du 24 nov. au 1 déc. ». */
export function dayRangeText(first: string, last: string): string {
  if (first === last) return dayLong.format(asUtcDate(first));
  return `du ${dayShort.format(asUtcDate(first))} au ${dayShort.format(asUtcDate(last))}`;
}

/** Période choisie au calendrier (jours AAAA-MM-JJ, bornes incluses). */
export interface CustomRange {
  from: string;
  to: string;
}

export interface ResolvedPeriod {
  key: PeriodKey;
  label: string;
  /** Premier et dernier jour couverts (AAAA-MM-JJ, heure du Maroc). */
  first: string;
  last: string;
  /** Texte des dates couvertes (« du 24 nov. au 1 déc. »). */
  rangeText: string;
  from: Date;
  to: Date;
  /** Nombre de jours calendaires couverts. */
  days: number;
  /** Durée réellement écoulée, en jours (une journée en cours compte pour sa partie écoulée). */
  spanDays: number;
  /** Découpage du graphique : par heure sur une seule journée, par jour sinon. */
  granularity: 'hour' | 'day';
  /** Tranches du graphique, dans l'ordre (AAAA-MM-JJ ou HH). */
  buckets: string[];
  /**
   * Période précédente de même durée, pour la comparaison.
   * `label` : « du 18 nov. au 24 nov. », « hier à la même heure » ; `phrase` : la même chose après « comparé à ».
   */
  previous: { from: Date; to: Date; buckets: string[]; label: string; phrase: string };
}

function rangePeriod(key: PeriodKey, first: string, last: string, now: Date): ResolvedPeriod {
  const today = dayKey(now);
  const days = daysBetween(first, last);
  const from = startOfDay(first);
  const running = last >= today;
  const to = running ? now : new Date(startOfDay(addDays(last, 1)).getTime() - 1);
  const granularity = days === 1 ? 'hour' : 'day';
  const buckets = granularity === 'hour' ? hourBuckets(running ? zonedParts(now).h + 1 : 24) : dayBuckets(first, days);

  const prevFirst = addDays(first, -days);
  const prevLast = addDays(last, -days);
  const prevFrom = startOfDay(prevFirst);
  const previousLabel =
    key === 'today' ? 'hier à la même heure' : key === 'yesterday' ? 'avant-hier' : dayRangeText(prevFirst, prevLast);
  const previousPhrase = key === 'today' || key === 'yesterday' ? previousLabel : `la période ${previousLabel}`;

  return {
    key,
    label: key === 'custom' ? dayRangeText(first, last) : PERIOD_LABELS[key],
    first,
    last,
    rangeText: dayRangeText(first, last),
    from,
    to,
    days,
    spanDays: Math.max(0.01, Math.round(((to.getTime() - from.getTime()) / 86_400_000) * 100) / 100),
    granularity,
    buckets,
    previous: {
      from: prevFrom,
      /* Même durée que la période en cours : aujourd'hui jusqu'à 11 h se compare à hier jusqu'à 11 h. */
      to: new Date(prevFrom.getTime() + (to.getTime() - from.getTime())),
      buckets: granularity === 'hour' ? buckets : dayBuckets(prevFirst, days),
      label: previousLabel,
      phrase: previousPhrase,
    },
  };
}

export function resolvePeriod(key: PeriodKey, now: Date, custom?: CustomRange | null): ResolvedPeriod {
  const today = dayKey(now);
  if (key === 'today') return rangePeriod(key, today, today, now);
  if (key === 'yesterday') {
    const yesterday = addDays(today, -1);
    return rangePeriod(key, yesterday, yesterday, now);
  }
  if (key === 'custom') return custom ? rangePeriod(key, custom.from, custom.to, now) : resolvePeriod('7', now);
  const count = Number(key);
  return rangePeriod(key, addDays(today, -(count - 1)), today, now);
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !DAY_PATTERN.test(raw)) return null;
  /* Refuse les dates impossibles (31 février...). */
  return addDays(raw, 0) === raw ? raw : null;
}

/** Plus ancien jour encore conservé en base. */
export function oldestDay(now: Date): string {
  return addDays(dayKey(now), -(VISIT_RETENTION_DAYS - 1));
}

/** Dates choisies (?du=AAAA-MM-JJ&au=AAAA-MM-JJ), ramenées dans la durée de conservation. */
export function parseCustomRange(
  du: string | string[] | undefined,
  au: string | string[] | undefined,
  now: Date,
): CustomRange | null {
  let from = parseDay(du);
  let to = parseDay(au);
  if (!from && !to) return null;
  from ??= to!;
  to ??= from;
  if (from > to) [from, to] = [to, from];
  const today = dayKey(now);
  const oldest = oldestDay(now);
  if (to > today) to = today;
  if (from < oldest) from = oldest;
  return from <= to ? { from, to } : null;
}

/* ───────────────────────── Segments et onglets ───────────────────────── */

/** Filtre appliqué à toute la page : une origine, un appareil ou un pays. */
export const SEGMENTS = {
  all: 'Tout le trafic',
  ads: 'Google Ads',
  seo: 'Google (naturel)',
  direct: 'Accès direct',
  social: 'Réseaux sociaux et WhatsApp',
  mobile: 'Mobile',
  desktop: 'Ordinateur',
  maroc: 'Visiteurs au Maroc',
  etranger: "Visiteurs à l'étranger",
} as const;
export type Segment = keyof typeof SEGMENTS;

export function parseSegment(value: string | string[] | undefined): Segment {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && Object.prototype.hasOwnProperty.call(SEGMENTS, raw) ? (raw as Segment) : 'all';
}

/** Condition MongoDB d'un segment (vide pour tout le trafic). */
export function segmentMatch(segment: Segment): Record<string, unknown> {
  switch (segment) {
    case 'ads':
      return { src: 'google_ads' };
    case 'seo':
      return { src: 'google' };
    case 'direct':
      return { src: 'direct' };
    case 'social':
      return { src: { $in: ['facebook', 'instagram', 'whatsapp'] } };
    case 'mobile':
      return { dev: 'mobile' };
    case 'desktop':
      return { dev: 'desktop' };
    case 'maroc':
      return { cc: 'MA' };
    case 'etranger':
      return { cc: { $type: 'string', $ne: 'MA' } };
    default:
      return {};
  }
}

export const STATS_TABS = {
  apercu: "Vue d'ensemble",
  origines: 'Origines',
  contacts: 'Contacts et demandes',
  voitures: 'Voitures',
  pages: 'Pages et clics',
  visiteurs: 'Visiteurs',
  visites: 'Visites',
} as const;
export type StatsTab = keyof typeof STATS_TABS;

export function parseTab(value: string | string[] | undefined): StatsTab {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && Object.prototype.hasOwnProperty.call(STATS_TABS, raw) ? (raw as StatsTab) : 'apercu';
}

/* ───────────────────────── Libellés ───────────────────────── */

export const SOURCE_LABELS: Record<SourceKey, string> = {
  google_ads: 'Google Ads',
  google: 'Google (naturel)',
  bing: 'Bing',
  facebook: 'Facebook',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  ai: 'Assistants IA',
  direct: 'Accès direct',
  campaign: 'Campagne (UTM)',
  referral: 'Autres sites',
};

/** Ordre d'affichage des origines nommées ; les autres sites suivent, classés par visites. */
const SOURCE_ORDER: SourceKey[] = ['google_ads', 'google', 'bing', 'facebook', 'instagram', 'whatsapp', 'ai', 'direct'];

export function sourceLabel(src: string, detail?: string | null): string {
  if (src === 'referral') return detail || SOURCE_LABELS.referral;
  if (src === 'campaign') return detail ? `Campagne : ${detail}` : SOURCE_LABELS.campaign;
  return SOURCE_LABELS[src as SourceKey] ?? src;
}

export const ACTION_LABELS: Record<string, string> = {
  wa: 'WhatsApp',
  tel: 'Appel',
  mail: 'E-mail',
  book: 'Bouton Réserver',
  car: 'Voiture',
  link: 'Lien',
  out: 'Site externe',
  lang: 'Langue',
  form: 'Formulaire commencé',
  submit: 'Formulaire envoyé',
  search: 'Recherche',
  res: 'Demande enregistrée',
  cta: 'Bouton',
};

/** Actions comptées comme des clics (le reste : étapes du parcours). */
export const CLICK_KINDS = ['wa', 'tel', 'mail', 'book', 'car', 'link', 'out', 'lang', 'cta', 'search'];

export const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Mobile',
  tablet: 'Tablette',
  desktop: 'Ordinateur',
};

export const LANG_LABELS: Record<string, string> = {
  fr: 'Français',
  en: 'Anglais',
  ar: 'Arabe',
};

export function countryName(code: string | null | undefined): string {
  if (!code) return 'Inconnu';
  try {
    return new Intl.DisplayNames(['fr'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function languageName(code: string | null | undefined): string {
  if (!code) return 'Inconnue';
  if (LANG_LABELS[code]) return LANG_LABELS[code];
  try {
    const name = new Intl.DisplayNames(['fr'], { type: 'language' }).of(code) ?? code;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return code;
  }
}

/** Nom lisible d'une adresse du site. */
export function pageLabel(path: string): string {
  const clean = stripLocale(path);
  const prefix = path.startsWith('/en') ? 'EN · ' : path.startsWith('/ar') ? 'AR · ' : '';
  if (clean === '/') return `${prefix}Accueil`;
  return `${prefix}${clean}`;
}

/** Nom d'un modèle à partir de son adresse (« range-rover-sport » ⇒ « Range Rover Sport »), faute de mieux. */
export function slugTitle(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => (/^\d/.test(word) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}

/** Jours dans l'ordre français (lundi d'abord). */
export const WEEKDAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

/* ───────────────────────── Pipeline MongoDB ───────────────────────── */

type Expr = Record<string, unknown> | string | number | boolean | null | unknown[];

const isTrue = (field: string): Expr => ({ $eq: [`$${field}`, true] });
const countIf = (expr: Expr) => ({ $sum: { $cond: [expr, 1, 0] } });
const countEvents = (kind: string): Expr => ({
  $size: { $filter: { input: { $ifNull: ['$ev', []] }, as: 'e', cond: { $eq: ['$$e.k', kind] } } },
});
const CONTACT: Expr = { $or: [isTrue('fl.wa'), isTrue('fl.tel'), isTrue('fl.sub')] };
const SUBMITTED: Expr = isTrue('fl.sub');
/** Actions qui valent prise de contact (pour le délai avant le premier contact). */
const CONTACT_EVENT_KINDS = ['wa', 'tel', 'res'];
/** Adresse d'une fiche véhicule, dans les trois langues. */
const VEHICLE_PAGE_REGEX = '^(/(en|ar))?/catalogue/[a-z0-9][a-z0-9-]*$';

/** Compteurs communs à chaque regroupement (visites, contacts, demandes). */
const VISIT_COUNTERS = {
  visits: { $sum: 1 },
  contacts: { $sum: '$_c' },
  subs: { $sum: '$_s' },
};

function byField(field: Expr, limit: number) {
  return [{ $group: { _id: field, ...VISIT_COUNTERS } }, { $sort: { visits: -1 as const, _id: 1 as const } }, { $limit: limit }];
}

/** Bornes (secondes) des durées de visite, et (pages) de la profondeur de visite. */
export const DURATION_BOUNDS = [0, 10, 30, 60, 180, 600];
export const DEPTH_BOUNDS = [0, 2, 3, 6, 11];

export const FACET_KEYS = [
  'totals',
  'funnel',
  'sources',
  'campaigns',
  'entries',
  'pages',
  'clicks',
  'actions',
  'vehicleViews',
  'vehicleActions',
  'devices',
  'countries',
  'cities',
  'langs',
  'browserLangs',
  'series',
  'heat',
  'durations',
  'depth',
  'contactPages',
  'contactDelays',
] as const;
export type FacetKey = (typeof FACET_KEYS)[number];

/** Regroupements utiles à la comparaison avec la période précédente. */
export const PREVIOUS_FACETS: readonly FacetKey[] = ['totals', 'funnel', 'sources', 'series'];

export interface PipelineOptions {
  segment?: Segment;
  /** Regroupements à calculer (tous par défaut). */
  facets?: readonly FacetKey[];
}

/**
 * Pipeline d'agrégation : une seule lecture de la période, tous les regroupements en parallèle ($facet).
 * Chaque visite est un document (pages et actions en tableaux) : les regroupements restent petits.
 */
export function buildStatsPipeline(
  period: Pick<ResolvedPeriod, 'from' | 'to' | 'granularity'>,
  options: PipelineOptions = {},
): Record<string, unknown>[] {
  const bucket =
    period.granularity === 'hour'
      ? { $dateToString: { format: '%H', date: '$at', timezone: STATS_TIMEZONE } }
      : { $dateToString: { format: '%Y-%m-%d', date: '$at', timezone: STATS_TIMEZONE } };

  const firstContact = {
    $min: {
      $map: {
        input: { $filter: { input: { $ifNull: ['$ev', []] }, as: 'e', cond: { $in: ['$$e.k', CONTACT_EVENT_KINDS] } } },
        as: 'e',
        in: '$$e.t',
      },
    },
  };

  const facets: Record<FacetKey, unknown[]> = {
    totals: [
      {
        $group: {
          _id: null,
          ...VISIT_COUNTERS,
          pageviews: { $sum: '$pv' },
          ads: countIf({ $eq: ['$src', 'google_ads'] }),
          wa: { $sum: countEvents('wa') },
          tel: { $sum: countEvents('tel') },
          mail: { $sum: countEvents('mail') },
          waVisits: countIf(isTrue('fl.wa')),
          telVisits: countIf(isTrue('fl.tel')),
          forms: countIf({ $or: [isTrue('fl.form'), SUBMITTED] }),
          bounces: countIf({ $lte: ['$pv', 1] }),
          duration: { $sum: '$_dur' },
        },
      },
    ],
    funnel: [
      {
        $group: {
          _id: null,
          visits: { $sum: 1 },
          browse: countIf({ $or: [isTrue('fl.cat'), isTrue('fl.veh'), isTrue('fl.form'), SUBMITTED] }),
          vehicle: countIf({ $or: [isTrue('fl.veh'), isTrue('fl.form'), SUBMITTED] }),
          form: countIf({ $or: [isTrue('fl.form'), SUBMITTED] }),
          sub: { $sum: '$_s' },
        },
      },
    ],
    sources: [
      {
        $group: {
          _id: { src: '$src', sd: { $cond: [{ $in: ['$src', ['referral', 'campaign']] }, '$sd', null] } },
          ...VISIT_COUNTERS,
          wa: { $sum: countEvents('wa') },
          tel: { $sum: countEvents('tel') },
          pageviews: { $sum: '$pv' },
          bounces: countIf({ $lte: ['$pv', 1] }),
          duration: { $sum: '$_dur' },
        },
      },
      { $sort: { visits: -1 } },
      { $limit: 60 },
    ],
    campaigns: [
      { $match: { $or: [{ cmp: { $type: 'string' } }, { med: { $type: 'string' } }] } },
      { $group: { _id: { src: '$src', sd: '$sd', med: '$med', cmp: '$cmp' }, ...VISIT_COUNTERS } },
      { $sort: { visits: -1 } },
      { $limit: 30 },
    ],
    entries: [
      { $group: { _id: '$entry', ...VISIT_COUNTERS, bounces: countIf({ $lte: ['$pv', 1] }) } },
      { $sort: { visits: -1, _id: 1 } },
      { $limit: 25 },
    ],
    pages: [
      { $unwind: { path: '$pages', includeArrayIndex: '_i' } },
      {
        $group: {
          _id: '$pages.p',
          views: { $sum: 1 },
          exits: countIf({ $eq: ['$_i', { $subtract: ['$_np', 1] }] }),
          dSum: { $sum: { $cond: [{ $isNumber: '$pages.d' }, '$pages.d', 0] } },
          dN: countIf({ $isNumber: '$pages.d' }),
          sSum: { $sum: { $cond: [{ $isNumber: '$pages.s' }, '$pages.s', 0] } },
          sN: countIf({ $isNumber: '$pages.s' }),
        },
      },
      { $sort: { views: -1, _id: 1 } },
      { $limit: 60 },
    ],
    clicks: [
      { $unwind: '$ev' },
      { $match: { 'ev.k': { $in: CLICK_KINDS } } },
      { $group: { _id: { k: '$ev.k', tg: '$ev.tg', p: '$ev.p', lb: '$ev.lb' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ],
    actions: [
      { $unwind: '$ev' },
      { $group: { _id: { k: '$ev.k', s: '$_id' }, n: { $sum: 1 } } },
      { $group: { _id: '$_id.k', count: { $sum: '$n' }, visits: { $sum: 1 } } },
    ],
    vehicleViews: [
      { $unwind: '$pages' },
      { $match: { 'pages.v': { $type: 'string' } } },
      { $group: { _id: { v: '$pages.v', s: '$_id' }, n: { $sum: 1 } } },
      { $group: { _id: '$_id.v', views: { $sum: '$n' }, visits: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 40 },
    ],
    vehicleActions: [
      { $unwind: '$ev' },
      {
        $match: {
          $or: [
            { 'ev.v': { $type: 'string' }, 'ev.k': { $in: ['car', 'book', 'form', 'res'] } },
            /* WhatsApp et appels lancés depuis une fiche véhicule. */
            { 'ev.k': { $in: ['wa', 'tel'] }, 'ev.p': { $regex: VEHICLE_PAGE_REGEX, $options: 'i' } },
          ],
        },
      },
      {
        $group: {
          _id: { v: '$ev.v', k: '$ev.k', p: { $cond: [{ $in: ['$ev.k', ['wa', 'tel']] }, '$ev.p', null] } },
          count: { $sum: 1 },
        },
      },
    ],
    devices: byField('$dev', 10),
    countries: byField('$cc', 30),
    cities: byField({ city: '$city', cc: '$cc' }, 30),
    langs: byField('$lang', 10),
    browserLangs: byField('$bl', 15),
    series: [
      {
        $group: {
          _id: bucket,
          ...VISIT_COUNTERS,
          pageviews: { $sum: '$pv' },
          ads: countIf({ $eq: ['$src', 'google_ads'] }),
          wa: { $sum: countEvents('wa') },
          tel: { $sum: countEvents('tel') },
        },
      },
    ],
    heat: [
      {
        $group: {
          _id: {
            d: { $dayOfWeek: { date: '$at', timezone: STATS_TIMEZONE } },
            h: { $hour: { date: '$at', timezone: STATS_TIMEZONE } },
          },
          visits: { $sum: 1 },
          contacts: { $sum: '$_c' },
        },
      },
    ],
    durations: [
      {
        $bucket: {
          groupBy: '$_dur',
          boundaries: DURATION_BOUNDS,
          default: 'more',
          output: { visits: { $sum: 1 }, contacts: { $sum: '$_c' } },
        },
      },
    ],
    depth: [
      {
        $bucket: {
          groupBy: '$pv',
          boundaries: DEPTH_BOUNDS,
          default: 'more',
          output: { visits: { $sum: 1 }, contacts: { $sum: '$_c' } },
        },
      },
    ],
    contactPages: [
      { $unwind: '$ev' },
      { $match: { 'ev.k': { $in: ['wa', 'tel', 'mail'] } } },
      {
        $group: {
          _id: { p: '$ev.p', s: '$_id' },
          wa: countIf({ $eq: ['$ev.k', 'wa'] }),
          tel: countIf({ $eq: ['$ev.k', 'tel'] }),
          mail: countIf({ $eq: ['$ev.k', 'mail'] }),
        },
      },
      { $group: { _id: '$_id.p', wa: { $sum: '$wa' }, tel: { $sum: '$tel' }, mail: { $sum: '$mail' }, visits: { $sum: 1 } } },
      { $sort: { visits: -1, _id: 1 } },
      { $limit: 20 },
    ],
    contactDelays: [
      { $match: { _fc: { $type: 'number' } } },
      { $project: { _id: 0, d: '$_fc' } },
      { $limit: 5000 },
    ],
  };

  const selected = options.facets ? Object.fromEntries(options.facets.map((key) => [key, facets[key]])) : facets;

  return [
    { $match: { at: { $gte: period.from, $lte: period.to }, ...segmentMatch(options.segment ?? 'all') } },
    {
      $project: {
        src: 1,
        sd: 1,
        med: 1,
        cmp: 1,
        entry: 1,
        dev: 1,
        cc: 1,
        city: 1,
        lang: 1,
        bl: 1,
        fl: 1,
        at: 1,
        pv: { $ifNull: ['$pv', 0] },
        pages: { $ifNull: ['$pages', []] },
        ev: { $ifNull: ['$ev', []] },
        _c: { $cond: [CONTACT, 1, 0] },
        _s: { $cond: [SUBMITTED, 1, 0] },
        _np: { $size: { $ifNull: ['$pages', []] } },
        _dur: { $sum: { $ifNull: ['$pages.d', []] } },
        /* Millisecondes entre l'arrivée et le premier WhatsApp, appel ou envoi de formulaire. */
        _fc: {
          $let: {
            vars: { first: firstContact },
            in: { $cond: [{ $eq: [{ $type: '$$first' }, 'date'] }, { $subtract: ['$$first', '$at'] }, null] },
          },
        },
      },
    },
    { $facet: selected },
  ];
}

/* ───────────────────────── Résultat brut ($facet) ───────────────────────── */

interface Counters {
  visits: number;
  contacts: number;
  subs: number;
}

type BucketRow = { _id: number | string; visits: number; contacts: number };

export interface RawStats {
  totals: (Counters & {
    pageviews: number;
    ads: number;
    wa: number;
    tel: number;
    mail?: number;
    waVisits: number;
    telVisits: number;
    forms: number;
    bounces: number;
    duration: number;
  })[];
  funnel: { visits: number; browse: number; vehicle: number; form: number; sub: number }[];
  sources: (Counters & {
    _id: { src: string; sd?: string | null };
    wa: number;
    tel: number;
    pageviews?: number;
    bounces?: number;
    duration?: number;
  })[];
  campaigns: (Counters & { _id: { src: string; sd?: string | null; med?: string | null; cmp?: string | null } })[];
  entries: (Counters & { _id: string | null; bounces: number })[];
  pages: { _id: string; views: number; exits: number; dSum: number; dN: number; sSum: number; sN: number }[];
  clicks: { _id: { k: string; tg?: string | null; p?: string | null; lb?: string | null }; count: number }[];
  actions: { _id: string; count: number; visits: number }[];
  vehicleViews: { _id: string; views: number; visits: number }[];
  vehicleActions: { _id: { v?: string | null; k: string; p?: string | null }; count: number }[];
  devices: (Counters & { _id: string | null })[];
  countries: (Counters & { _id: string | null })[];
  cities: (Counters & { _id: { city?: string | null; cc?: string | null } })[];
  langs: (Counters & { _id: string | null })[];
  browserLangs: (Counters & { _id: string | null })[];
  series: (Counters & { _id: string; pageviews: number; ads: number; wa?: number; tel?: number })[];
  heat: { _id: { d: number; h: number }; visits: number; contacts: number }[];
  durations: BucketRow[];
  depth: BucketRow[];
  contactPages: { _id: string | null; wa: number; tel: number; mail: number; visits: number }[];
  contactDelays: { d: number }[];
}

/** Résultat vide (période sans visite, ou regroupement non demandé). */
export const EMPTY_RAW: RawStats = {
  totals: [],
  funnel: [],
  sources: [],
  campaigns: [],
  entries: [],
  pages: [],
  clicks: [],
  actions: [],
  vehicleViews: [],
  vehicleActions: [],
  devices: [],
  countries: [],
  cities: [],
  langs: [],
  browserLangs: [],
  series: [],
  heat: [],
  durations: [],
  depth: [],
  contactPages: [],
  contactDelays: [],
};

/* ───────────────────────── Mise en forme ───────────────────────── */

export interface BreakdownRow {
  key: string;
  label: string;
  visits: number;
  contacts: number;
  submissions: number;
  /** Visites avec contact (WhatsApp, appel ou demande) / visites, en %. */
  contactRate: number;
  /** Part des visites de la période, en %. */
  share: number;
}

export interface SourceRow extends BreakdownRow {
  src: string;
  whatsapp: number;
  calls: number;
  /** Visites d'une seule page / visites, en %. */
  bounceRate: number;
  /** Durée moyenne d'une visite, en secondes. */
  avgDuration: number;
  pagesPerVisit: number;
}

export interface CampaignRow extends BreakdownRow {
  source: string;
  utmSource: string;
  medium: string;
  campaign: string;
}

export interface EntryRow extends BreakdownRow {
  path: string;
  bounceRate: number;
}

export interface PageRow {
  path: string;
  label: string;
  views: number;
  exits: number;
  exitRate: number;
  avgDuration: number | null;
  avgScroll: number | null;
}

export interface FunnelStep {
  key: string;
  label: string;
  count: number;
  /** Part des visites, en %. */
  ofVisits: number;
  /** Visites perdues depuis l'étape précédente. */
  lost: number;
  /** Perte depuis l'étape précédente, en %. */
  lostRate: number;
}

export interface ClickRow {
  kind: string;
  kindLabel: string;
  target: string;
  page: string;
  count: number;
}

export interface ActionTotal {
  kind: string;
  label: string;
  count: number;
  visits: number;
}

export interface VehicleRow {
  slug: string;
  /** Nom du modèle (déduit de l'adresse ; remplacé par le nom de la flotte quand il est connu). */
  label: string;
  views: number;
  visits: number;
  clicks: number;
  /** Clics WhatsApp et appels lancés depuis la fiche. */
  whatsapp: number;
  calls: number;
  forms: number;
  submissions: number;
  /** Demandes envoyées / visites de la fiche, en %. */
  requestRate: number;
}

export interface SeriesPoint {
  bucket: string;
  label: string;
  visits: number;
  pageviews: number;
  ads: number;
  contacts: number;
  submissions: number;
  whatsapp: number;
  calls: number;
}

/** Carte jour × heure (lundi d'abord, heures 0 à 23). */
export interface HeatMap {
  /** Totaux par case. */
  visits: number[][];
  contacts: number[][];
  /** Nombre de fois où chaque jour de la semaine est couvert (0 : jour absent de la période mesurée). */
  days: number[];
  /** Moyennes par jour de la semaine (total / nombre de ces jours couverts). */
  avgVisits: number[][];
  avgContacts: number[][];
  byDay: { visits: number; contacts: number; avgVisits: number; avgContacts: number }[];
  byHour: { visits: number; contacts: number }[];
  /** Plus forte moyenne d'une case. */
  max: { visits: number; contacts: number };
  /** Créneau le plus fréquenté, et celui qui donne le plus de contacts (en moyenne). */
  peak: { day: number; hour: number; visits: number; average: number } | null;
  contactPeak: { day: number; hour: number; contacts: number; average: number } | null;
}

export interface DistributionRow {
  key: string;
  label: string;
  visits: number;
  share: number;
  contactRate: number;
}

export interface ContactPageRow {
  path: string;
  label: string;
  whatsapp: number;
  calls: number;
  mail: number;
  visits: number;
}

export interface ContactDelay {
  /** Visites avec un premier contact daté. */
  count: number;
  /** Délai médian avant le premier contact, en secondes. */
  median: number | null;
  buckets: { key: string; label: string; count: number; share: number }[];
}

export interface SiteStats {
  totals: {
    visits: number;
    pageviews: number;
    adsVisits: number;
    whatsappClicks: number;
    callClicks: number;
    whatsappVisits: number;
    callVisits: number;
    submissions: number;
    formsStarted: number;
    contactVisits: number;
    contactRate: number;
    mailClicks: number;
    pagesPerVisit: number;
    bounceRate: number;
    avgDuration: number;
  };
  sources: SourceRow[];
  campaigns: CampaignRow[];
  entries: EntryRow[];
  exits: PageRow[];
  pages: PageRow[];
  funnel: FunnelStep[];
  clicks: ClickRow[];
  actions: ActionTotal[];
  vehicles: VehicleRow[];
  devices: BreakdownRow[];
  countries: BreakdownRow[];
  cities: BreakdownRow[];
  langs: BreakdownRow[];
  browserLangs: BreakdownRow[];
  series: SeriesPoint[];
  heat: HeatMap;
  durations: DistributionRow[];
  depth: DistributionRow[];
  contactPages: ContactPageRow[];
  contactDelay: ContactDelay;
}

/** Pourcentage arrondi à une décimale ; 0 si le dénominateur est nul. */
export function percent(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function breakdown<T extends Counters>(rows: T[], total: number, keyOf: (row: T) => string, labelOf: (row: T) => string): BreakdownRow[] {
  return rows.map((row) => ({
    key: keyOf(row),
    label: labelOf(row),
    visits: row.visits,
    contacts: row.contacts,
    submissions: row.subs,
    contactRate: percent(row.contacts, row.visits),
    share: percent(row.visits, total),
  }));
}

/** Origines : les catégories nommées dans un ordre fixe (même à zéro pour Google Ads), puis les autres sites. */
export function shapeSources(rows: RawStats['sources'], totalVisits: number): SourceRow[] {
  type Sum = { src: string; detail: string; visits: number; contacts: number; subs: number; wa: number; tel: number; pv: number; bounces: number; duration: number };
  const merged = new Map<string, Sum>();
  for (const row of rows) {
    const src = row._id.src || 'direct';
    const detail = src === 'referral' || src === 'campaign' ? row._id.sd ?? '' : '';
    const key = detail ? `${src}:${detail}` : src;
    const sum = merged.get(key) ?? { src, detail, visits: 0, contacts: 0, subs: 0, wa: 0, tel: 0, pv: 0, bounces: 0, duration: 0 };
    sum.visits += row.visits;
    sum.contacts += row.contacts;
    sum.subs += row.subs;
    sum.wa += row.wa ?? 0;
    sum.tel += row.tel ?? 0;
    sum.pv += row.pageviews ?? 0;
    sum.bounces += row.bounces ?? 0;
    sum.duration += row.duration ?? 0;
    merged.set(key, sum);
  }
  /* Google Ads reste affiché même à zéro : c'est l'origine payante. */
  if (!merged.has('google_ads')) {
    merged.set('google_ads', { src: 'google_ads', detail: '', visits: 0, contacts: 0, subs: 0, wa: 0, tel: 0, pv: 0, bounces: 0, duration: 0 });
  }
  const rank = (row: SourceRow) => {
    const index = SOURCE_ORDER.indexOf(row.src as SourceKey);
    return index === -1 ? SOURCE_ORDER.length : index;
  };
  return [...merged.entries()]
    .map(([key, sum]): SourceRow => ({
      key,
      src: sum.src,
      label: sourceLabel(sum.src, sum.detail),
      visits: sum.visits,
      contacts: sum.contacts,
      submissions: sum.subs,
      whatsapp: sum.wa,
      calls: sum.tel,
      contactRate: percent(sum.contacts, sum.visits),
      share: percent(sum.visits, totalVisits),
      bounceRate: percent(sum.bounces, sum.visits),
      avgDuration: sum.visits ? Math.round(sum.duration / sum.visits) : 0,
      pagesPerVisit: sum.visits ? Math.round((sum.pv / sum.visits) * 10) / 10 : 0,
    }))
    .filter((row) => row.visits > 0 || row.src === 'google_ads')
    .sort((a, b) => rank(a) - rank(b) || b.visits - a.visits || a.label.localeCompare(b.label));
}

/** Parcours : visite → catalogue ou fiche → fiche véhicule → formulaire commencé → demande envoyée. */
export function shapeFunnel(raw: RawStats['funnel'][number] | undefined): FunnelStep[] {
  const values = raw ?? { visits: 0, browse: 0, vehicle: 0, form: 0, sub: 0 };
  const steps: [string, string, number][] = [
    ['visits', 'Visite', values.visits],
    ['browse', 'Catalogue ou fiche vue', values.browse],
    ['vehicle', 'Fiche véhicule vue', values.vehicle],
    ['form', 'Formulaire commencé', values.form],
    ['sub', 'Demande envoyée', values.sub],
  ];
  return steps.map(([key, label, count], index) => {
    const previous = index === 0 ? count : steps[index - 1][2];
    const lost = Math.max(0, previous - count);
    return { key, label, count, ofVisits: percent(count, values.visits), lost, lostRate: percent(lost, previous) };
  });
}

function shapePages(rows: RawStats['pages']): PageRow[] {
  return rows.map((row) => ({
    path: row._id,
    label: pageLabel(row._id),
    views: row.views,
    exits: row.exits,
    exitRate: percent(row.exits, row.views),
    avgDuration: row.dN ? Math.round(row.dSum / row.dN) : null,
    avgScroll: row.sN ? Math.round(row.sSum / row.sN) : null,
  }));
}

/**
 * Modèles : vues de fiche et actions (clics vers la fiche, bouton Réserver, WhatsApp et appels depuis la fiche,
 * formulaire, demande).
 */
export function shapeVehicles(views: RawStats['vehicleViews'], actions: RawStats['vehicleActions']): VehicleRow[] {
  const rows = new Map<string, VehicleRow>();
  const row = (slug: string) => {
    let current = rows.get(slug);
    if (!current) {
      current = { slug, label: slugTitle(slug), views: 0, visits: 0, clicks: 0, whatsapp: 0, calls: 0, forms: 0, submissions: 0, requestRate: 0 };
      rows.set(slug, current);
    }
    return current;
  };
  for (const view of views) {
    const current = row(view._id);
    current.views += view.views;
    current.visits += view.visits;
  }
  for (const action of actions) {
    const slug = action._id.v || (action._id.p ? vehicleSlugOf(action._id.p) : undefined);
    if (!slug) continue;
    const current = row(slug);
    const kind = action._id.k;
    if (kind === 'car' || kind === 'book') current.clicks += action.count;
    if (kind === 'wa') current.whatsapp += action.count;
    if (kind === 'tel') current.calls += action.count;
    if (kind === 'form') current.forms += action.count;
    if (kind === 'res') current.submissions += action.count;
  }
  for (const current of rows.values()) current.requestRate = percent(current.submissions, current.visits);
  return [...rows.values()]
    .sort((a, b) => b.views - a.views || b.clicks - a.clicks || a.slug.localeCompare(b.slug))
    .slice(0, 30);
}

/** Nombre de lundis, mardis... (lundi d'abord) entre deux jours inclus. */
export function weekdayCounts(first: string, last: string): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  if (first > last) return counts;
  for (let day = first; day <= last; day = addDays(day, 1)) counts[(asUtcDate(day).getUTCDay() + 6) % 7] += 1;
  return counts;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/**
 * Carte jour × heure ; MongoDB numérote les jours du dimanche (1) au samedi (7).
 * Les moyennes divisent par le nombre de fois où chaque jour de la semaine est couvert : une période
 * de 30 jours compte parfois 5 lundis pour 4 mercredis, et un jour absent de la mesure reste à part.
 */
export function shapeHeat(rows: RawStats['heat'], days: number[] = [1, 1, 1, 1, 1, 1, 1]): HeatMap {
  const grid = () => Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  const visits = grid();
  const contacts = grid();
  for (const row of rows) {
    const day = (row._id.d + 5) % 7;
    const hour = row._id.h;
    if (day < 0 || day > 6 || hour < 0 || hour > 23) continue;
    visits[day][hour] += row.visits;
    contacts[day][hour] += row.contacts;
  }
  const average = (matrix: number[][]) => matrix.map((line, day) => line.map((value) => (days[day] ? value / days[day] : 0)));
  const avgVisits = average(visits);
  const avgContacts = average(contacts);
  const byDay = visits.map((line, day) => ({
    visits: sum(line),
    contacts: sum(contacts[day]),
    avgVisits: round1(sum(avgVisits[day])),
    avgContacts: round1(sum(avgContacts[day])),
  }));
  const byHour = Array.from({ length: 24 }, (_, hour) => ({
    visits: sum(visits.map((line) => line[hour])),
    contacts: sum(contacts.map((line) => line[hour])),
  }));
  let peak: HeatMap['peak'] = null;
  let contactPeak: HeatMap['contactPeak'] = null;
  for (let day = 0; day < 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      if (avgVisits[day][hour] > (peak?.average ?? 0)) {
        peak = { day, hour, visits: visits[day][hour], average: round1(avgVisits[day][hour]) };
      }
      if (avgContacts[day][hour] > (contactPeak?.average ?? 0)) {
        contactPeak = { day, hour, contacts: contacts[day][hour], average: round1(avgContacts[day][hour]) };
      }
    }
  }
  return {
    visits,
    contacts,
    days,
    avgVisits,
    avgContacts,
    byDay,
    byHour,
    max: { visits: Math.max(0, ...avgVisits.flat()), contacts: Math.max(0, ...avgContacts.flat()) },
    peak,
    contactPeak,
  };
}

/** Partie de la période réellement couverte par la mesure (elle a pu commencer en cours de période). */
export interface Coverage {
  from: Date;
  /** Premier jour couvert (AAAA-MM-JJ). */
  first: string;
  /** Jours écoulés depuis le début de la couverture. */
  spanDays: number;
  /** La mesure a commencé après le début de la période. */
  partial: boolean;
  /** Nombre de lundis, mardis... couverts (lundi d'abord). */
  weekdays: number[];
  /** Première tranche du graphique couverte. */
  firstBucket: number;
}

export function resolveCoverage(period: ResolvedPeriod, dataSince: Date | null): Coverage {
  const partial = !!dataSince && dataSince.getTime() > period.from.getTime();
  const from = partial ? dataSince! : period.from;
  const first = partial ? dayKey(from) : period.first;
  const firstBucket =
    period.granularity === 'hour'
      ? partial && first === period.first
        ? zonedParts(from).h
        : partial
          ? period.buckets.length
          : 0
      : period.buckets.findIndex((bucket) => bucket >= first);
  return {
    from,
    first,
    spanDays: Math.max(0.01, Math.round(((period.to.getTime() - from.getTime()) / 86_400_000) * 100) / 100),
    partial,
    weekdays: weekdayCounts(first, period.last),
    /* -1 : la mesure commence après la fin de la période. */
    firstBucket: firstBucket === -1 ? period.buckets.length : Math.min(firstBucket, period.buckets.length),
  };
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

const DURATION_LABELS = ['Moins de 10 s', '10 à 30 s', '30 s à 1 min', '1 à 3 min', '3 à 10 min', 'Plus de 10 min'];
const DEPTH_LABELS = ['1 page', '2 pages', '3 à 5 pages', '6 à 10 pages', 'Plus de 10 pages'];

/** Répartition par tranche ($bucket), toutes les tranches présentes même à zéro. */
function shapeDistribution(rows: RawStats['durations'], bounds: number[], labels: string[], total: number): DistributionRow[] {
  const keys = [...bounds.slice(0, -1).map(String), 'more'];
  const byKey = new Map(rows.map((row) => [String(row._id), row]));
  return keys.map((key, index) => {
    const row = byKey.get(key);
    const visits = row?.visits ?? 0;
    return { key, label: labels[index], visits, share: percent(visits, total), contactRate: percent(row?.contacts ?? 0, visits) };
  });
}

const DELAY_BUCKETS: [string, string, number][] = [
  ['30s', 'Moins de 30 s', 30],
  ['2m', '30 s à 2 min', 120],
  ['5m', '2 à 5 min', 300],
  ['15m', '5 à 15 min', 900],
  ['more', 'Plus de 15 min', Infinity],
];

/** Délai avant le premier contact (millisecondes ⇒ secondes) : médiane et répartition. */
export function shapeContactDelay(rows: RawStats['contactDelays']): ContactDelay {
  const seconds = rows
    .map((row) => row.d / 1000)
    .filter((value) => Number.isFinite(value) && value >= 0)
    .sort((a, b) => a - b);
  const count = seconds.length;
  const middle = Math.floor(count / 2);
  const median = count === 0 ? null : Math.round(count % 2 ? seconds[middle] : (seconds[middle - 1] + seconds[middle]) / 2);
  const counts = DELAY_BUCKETS.map(() => 0);
  for (const value of seconds) counts[DELAY_BUCKETS.findIndex(([, , max]) => value < max)] += 1;
  return {
    count,
    median,
    buckets: DELAY_BUCKETS.map(([key, label], index) => ({ key, label, count: counts[index], share: percent(counts[index], count) })),
  };
}

export function bucketLabel(bucket: string, granularity: 'hour' | 'day'): string {
  if (granularity === 'hour') return `${bucket} h`;
  const [y, m, d] = bucket.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Série jour par jour (ou heure par heure), avec des zéros pour les tranches sans visite. */
export function fillSeries(rows: RawStats['series'], period: Pick<ResolvedPeriod, 'buckets' | 'granularity'>): SeriesPoint[] {
  const byBucket = new Map(rows.map((row) => [row._id, row]));
  return period.buckets.map((bucket) => {
    const row = byBucket.get(bucket);
    return {
      bucket,
      label: bucketLabel(bucket, period.granularity),
      visits: row?.visits ?? 0,
      pageviews: row?.pageviews ?? 0,
      ads: row?.ads ?? 0,
      contacts: row?.contacts ?? 0,
      submissions: row?.subs ?? 0,
      whatsapp: row?.wa ?? 0,
      calls: row?.tel ?? 0,
    };
  });
}

export function shapeStats(
  raw: RawStats,
  period: Pick<ResolvedPeriod, 'buckets' | 'granularity'>,
  options: { weekdays?: number[] } = {},
): SiteStats {
  const t = raw.totals[0];
  const visits = t?.visits ?? 0;
  const pages = shapePages(raw.pages ?? []);

  return {
    totals: {
      visits,
      pageviews: t?.pageviews ?? 0,
      adsVisits: t?.ads ?? 0,
      whatsappClicks: t?.wa ?? 0,
      callClicks: t?.tel ?? 0,
      whatsappVisits: t?.waVisits ?? 0,
      callVisits: t?.telVisits ?? 0,
      submissions: t?.subs ?? 0,
      formsStarted: t?.forms ?? 0,
      contactVisits: t?.contacts ?? 0,
      contactRate: percent(t?.contacts ?? 0, visits),
      mailClicks: t?.mail ?? 0,
      pagesPerVisit: visits ? Math.round(((t?.pageviews ?? 0) / visits) * 10) / 10 : 0,
      bounceRate: percent(t?.bounces ?? 0, visits),
      avgDuration: visits ? Math.round((t?.duration ?? 0) / visits) : 0,
    },
    sources: shapeSources(raw.sources ?? [], visits),
    campaigns: (raw.campaigns ?? []).map((row) => ({
      key: [row._id.src, row._id.sd, row._id.med, row._id.cmp].join('|'),
      label: row._id.cmp || '(sans nom)',
      source: sourceLabel(row._id.src, row._id.sd),
      utmSource: row._id.sd || '—',
      medium: row._id.med || '—',
      campaign: row._id.cmp || '—',
      visits: row.visits,
      contacts: row.contacts,
      submissions: row.subs,
      contactRate: percent(row.contacts, row.visits),
      share: percent(row.visits, visits),
    })),
    entries: (raw.entries ?? []).map((row) => ({
      key: row._id ?? '',
      path: row._id ?? '',
      label: pageLabel(row._id ?? '/'),
      visits: row.visits,
      contacts: row.contacts,
      submissions: row.subs,
      contactRate: percent(row.contacts, row.visits),
      share: percent(row.visits, visits),
      bounceRate: percent(row.bounces, row.visits),
    })),
    exits: pages
      .filter((row) => row.exits > 0)
      .sort((a, b) => b.exits - a.exits || b.exitRate - a.exitRate)
      .slice(0, 20),
    pages: pages.slice(0, 25),
    funnel: shapeFunnel(raw.funnel?.[0]),
    clicks: (raw.clicks ?? []).map((row) => ({
      kind: row._id.k,
      kindLabel: ACTION_LABELS[row._id.k] ?? row._id.k,
      target: row._id.lb ? `${row._id.lb}${row._id.tg ? ` → ${row._id.tg}` : ''}` : row._id.tg ?? '',
      page: row._id.p ?? '',
      count: row.count,
    })),
    actions: (raw.actions ?? [])
      .map((row) => ({ kind: row._id, label: ACTION_LABELS[row._id] ?? row._id, count: row.count, visits: row.visits }))
      .sort((a, b) => b.count - a.count),
    vehicles: shapeVehicles(raw.vehicleViews ?? [], raw.vehicleActions ?? []),
    devices: breakdown(raw.devices ?? [], visits, (row) => row._id ?? 'inconnu', (row) => DEVICE_LABELS[row._id ?? ''] ?? 'Inconnu'),
    countries: breakdown(raw.countries ?? [], visits, (row) => row._id ?? 'inconnu', (row) => countryName(row._id)),
    cities: breakdown(
      raw.cities ?? [],
      visits,
      (row) => `${row._id.city ?? ''}|${row._id.cc ?? ''}`,
      (row) => `${row._id.city || 'Ville inconnue'}${row._id.cc ? ` (${countryName(row._id.cc)})` : ''}`,
    ),
    langs: breakdown(raw.langs ?? [], visits, (row) => row._id ?? 'inconnue', (row) => languageName(row._id)),
    browserLangs: breakdown(raw.browserLangs ?? [], visits, (row) => row._id ?? 'inconnue', (row) => languageName(row._id)),
    series: fillSeries(raw.series ?? [], period),
    heat: shapeHeat(raw.heat ?? [], options.weekdays),
    durations: shapeDistribution(raw.durations ?? [], DURATION_BOUNDS, DURATION_LABELS, visits),
    depth: shapeDistribution(raw.depth ?? [], DEPTH_BOUNDS, DEPTH_LABELS, visits),
    contactPages: (raw.contactPages ?? []).map((row) => ({
      path: row._id ?? '',
      label: pageLabel(row._id ?? '/'),
      whatsapp: row.wa,
      calls: row.tel,
      mail: row.mail,
      visits: row.visits,
    })),
    contactDelay: shapeContactDelay(raw.contactDelays ?? []),
  };
}

/* ───────────────────────── Visites récentes ───────────────────────── */

export const VISITS_PAGE_SIZE = 50;

export const VISIT_FILTERS = {
  all: 'Toutes',
  contact: 'Avec contact',
  wa: 'WhatsApp',
  tel: 'Appel',
  sub: 'Avec demande',
  vehicle: 'Fiche véhicule vue',
  bounce: 'Une seule page',
} as const;
export type VisitFilter = keyof typeof VISIT_FILTERS;

export function parseVisitFilter(value: string | string[] | undefined): VisitFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && Object.prototype.hasOwnProperty.call(VISIT_FILTERS, raw) ? (raw as VisitFilter) : 'all';
}

export function parsePage(value: string | string[] | undefined): number {
  const raw = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(raw) && raw > 0 && raw < 10_000 ? raw : 1;
}

/** Filtre MongoDB de la liste des visites. */
export function visitsFilter(
  period: Pick<ResolvedPeriod, 'from' | 'to'>,
  filter: VisitFilter,
  segment: Segment = 'all',
): Record<string, unknown> {
  const base: Record<string, unknown> = { at: { $gte: period.from, $lte: period.to }, ...segmentMatch(segment) };
  if (filter === 'contact') base.$or = [{ 'fl.wa': true }, { 'fl.tel': true }, { 'fl.sub': true }];
  if (filter === 'wa') base['fl.wa'] = true;
  if (filter === 'tel') base['fl.tel'] = true;
  if (filter === 'sub') base['fl.sub'] = true;
  if (filter === 'vehicle') base['fl.veh'] = true;
  if (filter === 'bounce') base.pv = { $lte: 1 };
  return base;
}

/** Une visite est « en cours » si le site a donné signe de vie dans les 5 dernières minutes. */
export const LIVE_WINDOW_MS = 5 * 60 * 1000;

export function isLive(last: Date | string | null | undefined, now: Date): boolean {
  if (!last) return false;
  return now.getTime() - new Date(last).getTime() <= LIVE_WINDOW_MS;
}

export interface VisitRow {
  id: string;
  at: string;
  /** Dernier signe de vie de la visite. */
  last: string | null;
  ip: string;
  place: string;
  region: string;
  source: string;
  campaign: string;
  device: string;
  entry: string;
  pageviews: number;
  duration: number;
  actions: { whatsapp: number; calls: number; formStarted: boolean; submitted: boolean };
  pages: { path: string; label: string; duration: number | null; scroll: number | null; at: string | null }[];
  events: { kind: string; label: string; target: string; page: string; at: string | null }[];
}

export function toVisitRow(visit: ISiteVisit): VisitRow {
  const pages = [...(visit.pages ?? [])].sort((a, b) => a.n - b.n);
  const events = visit.ev ?? [];
  const count = (kind: string) => events.filter((event) => event.k === kind).length;
  return {
    id: String(visit._id),
    at: new Date(visit.at).toISOString(),
    last: visit.last ? new Date(visit.last).toISOString() : null,
    ip: visit.ip ?? '—',
    place: [visit.city, visit.cc ? countryName(visit.cc) : null].filter(Boolean).join(', ') || 'Inconnue',
    region: visit.region ?? '',
    source: sourceLabel(visit.src, visit.sd),
    campaign: [visit.med, visit.cmp].filter(Boolean).join(' · '),
    device: DEVICE_LABELS[visit.dev ?? ''] ?? 'Inconnu',
    entry: visit.entry ?? pages[0]?.p ?? '/',
    pageviews: visit.pv ?? pages.length,
    duration: pages.reduce((sum, page) => sum + (typeof page.d === 'number' ? page.d : 0), 0),
    actions: {
      whatsapp: count('wa'),
      calls: count('tel'),
      formStarted: !!(visit.fl?.form || visit.fl?.sub),
      submitted: !!visit.fl?.sub,
    },
    pages: pages.map((page) => ({
      path: page.p,
      label: pageLabel(page.p),
      duration: typeof page.d === 'number' ? page.d : null,
      scroll: typeof page.s === 'number' ? page.s : null,
      at: page.t ? new Date(page.t).toISOString() : null,
    })),
    events: events.map((event) => ({
      kind: event.k,
      label: ACTION_LABELS[event.k] ?? event.k,
      target: [event.lb, event.tg].filter(Boolean).join(' → '),
      page: event.p,
      at: event.t ? new Date(event.t).toISOString() : null,
    })),
  };
}

/* ───────────────────────── En ce moment ───────────────────────── */

export interface LiveVisitor {
  id: string;
  /** Page affichée en dernier. */
  page: string;
  source: string;
  device: string;
  place: string;
  startedAt: string;
  pageviews: number;
  contact: boolean;
}

export interface LiveSnapshot {
  at: string;
  /** Heure de la lecture (« 14:05 »), formatée côté serveur. */
  clock: string;
  /** Nombre de visiteurs présents (la liste est limitée aux 30 plus récents). */
  count: number;
  visitors: LiveVisitor[];
  today: { visits: number; contacts: number };
}

export function toLiveVisitor(visit: ISiteVisit): LiveVisitor {
  const pages = [...(visit.pages ?? [])].sort((a, b) => a.n - b.n);
  return {
    id: String(visit._id),
    page: pageLabel(pages.at(-1)?.p ?? visit.entry ?? '/'),
    source: sourceLabel(visit.src, visit.sd),
    device: DEVICE_LABELS[visit.dev ?? ''] ?? 'Inconnu',
    place: [visit.city, visit.cc ? countryName(visit.cc) : null].filter(Boolean).join(', ') || 'Lieu inconnu',
    startedAt: new Date(visit.at).toISOString(),
    pageviews: visit.pv ?? pages.length,
    contact: !!(visit.fl?.wa || visit.fl?.tel || visit.fl?.sub),
  };
}

/** Durée lisible : 45 s, 3 min 05, 1 h 02. */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '—';
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`;
  return `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`;
}

