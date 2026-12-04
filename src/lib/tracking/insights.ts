import type { SiteRequests } from './requests';
import { WEEKDAYS, formatDuration, type Segment, type SeriesPoint, type SiteStats, type StatsTab } from './stats';

/**
 * Comparaison avec la période précédente et constats automatiques (« À retenir »).
 * Fonctions pures : elles ne lisent que les statistiques déjà calculées.
 */

/* ───────────────────────── Comparaison ───────────────────────── */

export interface Delta {
  previous: number;
  /** Écart brut (en points pour un taux). */
  diff: number;
  /** Évolution en %, null si la période précédente est à zéro. */
  pct: number | null;
}

export function delta(current: number, previous: number): Delta {
  return {
    previous,
    diff: Math.round((current - previous) * 10) / 10,
    pct: previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null,
  };
}

export type TotalKey = keyof SiteStats['totals'];

export interface Comparison {
  /** « les 7 jours précédents », « hier à la même heure »... */
  label: string;
  totals: Record<TotalKey, Delta>;
  /** Visites par origine (clé de SourceRow). */
  sources: Record<string, Delta>;
  /** Série de la période précédente, alignée tranche par tranche sur la période en cours. */
  series: SeriesPoint[];
}

export function compareStats(current: SiteStats, previous: SiteStats, label: string): Comparison {
  const totals = Object.fromEntries(
    (Object.keys(current.totals) as TotalKey[]).map((key) => [key, delta(current.totals[key], previous.totals[key] ?? 0)]),
  ) as Record<TotalKey, Delta>;
  const previousSources = new Map(previous.sources.map((row) => [row.key, row.visits]));
  const sources = Object.fromEntries(current.sources.map((row) => [row.key, delta(row.visits, previousSources.get(row.key) ?? 0)]));
  return { label, totals, sources, series: previous.series };
}

/**
 * La comparaison n'a de sens que si la période précédente est entièrement couverte par la collecte
 * (début de la mesure, ou visites supprimées après la durée de conservation).
 */
export function canCompare(previousFrom: Date, dataSince: Date | null): boolean {
  return !!dataSince && previousFrom.getTime() >= dataSince.getTime();
}

/* ───────────────────────── À retenir ───────────────────────── */

export type InsightTone = 'good' | 'warn' | 'info';

export interface Insight {
  key: string;
  tone: InsightTone;
  title: string;
  detail?: string;
  /** Onglet où voir le détail. */
  tab?: StatsTab;
  /** Lien vers une autre page du back-office. */
  href?: string;
}

const nf = new Intl.NumberFormat('fr-FR');
const n = (value: number) => nf.format(value);
const pct = (value: number) => `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
const plural = (count: number, one: string, many: string) => `${n(count)} ${count > 1 ? many : one}`;

/** Seuils minimaux pour ne pas tirer de conclusion de trois visites. */
const MIN_VISITS = 15;

/**
 * Visites hors Google Ads (pour comparer les annonces au reste du site, et non à une moyenne qui les inclut).
 * Null s'il y en a trop peu, par exemple quand la page est filtrée sur Google Ads.
 */
export function othersThanAds(stats: SiteStats): { visits: number; contacts: number; rate: number } | null {
  const ads = stats.sources.find((row) => row.src === 'google_ads');
  const visits = stats.totals.visits - (ads?.visits ?? 0);
  const contacts = stats.totals.contactVisits - (ads?.contacts ?? 0);
  if (visits < MIN_VISITS) return null;
  return { visits, contacts, rate: Math.round((contacts / visits) * 1000) / 10 };
}

export function buildInsights(input: {
  stats: SiteStats;
  comparison: Comparison | null;
  requests: SiteRequests | null;
  /** Segment appliqué à la page : certains constats n'ont alors plus de sens. */
  segment?: Segment;
  limit?: number;
}): Insight[] {
  const { stats, comparison, requests, segment = 'all' } = input;
  const { totals } = stats;
  const found: { rank: number; insight: Insight }[] = [];
  const add = (rank: number, insight: Insight) => found.push({ rank, insight });

  /* Demandes du site sans réponse : la seule chose vraiment urgente. */
  if (requests && requests.pending > 0) {
    add(0, {
      key: 'pending',
      tone: 'warn',
      title: `${plural(requests.pending, 'demande du site attend', 'demandes du site attendent')} une réponse`,
      detail: 'Reçues sur la période et toujours « en attente » dans les réservations. Une réponse rapide évite que le client parte ailleurs.',
      href: '/reservations',
    });
  }

  if (comparison && comparison.totals.visits.previous >= 10) {
    const change = comparison.totals.visits.pct ?? 0;
    if (Math.abs(change) >= 10) {
      add(1, {
        key: 'visits-trend',
        tone: change > 0 ? 'good' : 'warn',
        title: `Visites ${change > 0 ? 'en hausse' : 'en baisse'} de ${pct(Math.abs(change))}`,
        detail: `${n(totals.visits)} visites contre ${n(comparison.totals.visits.previous)} (${comparison.label}).`,
      });
    }
  }

  if (comparison && totals.visits >= 30 && comparison.totals.visits.previous >= 30) {
    const diff = comparison.totals.contactRate.diff;
    if (Math.abs(diff) >= 1) {
      add(2, {
        key: 'contact-trend',
        tone: diff > 0 ? 'good' : 'warn',
        title: `Taux de contact ${diff > 0 ? 'en hausse' : 'en baisse'} de ${Math.abs(diff).toLocaleString('fr-FR')} point${Math.abs(diff) >= 2 ? 's' : ''}`,
        detail: `${pct(totals.contactRate)} des visites contactent l'agence, contre ${pct(comparison.totals.contactRate.previous)} (${comparison.label}).`,
      });
    }
  }

  const ads = stats.sources.find((row) => row.src === 'google_ads');
  const others = othersThanAds(stats);
  if (ads && ads.visits >= MIN_VISITS) {
    if (ads.contacts === 0) {
      add(1, {
        key: 'ads-no-contact',
        tone: 'warn',
        title: `${n(ads.visits)} visites Google Ads, aucun contact`,
        detail: "Les annonces amènent du monde mais personne n'écrit ni n'appelle : vérifier les mots-clés et la page d'arrivée.",
        tab: 'origines',
      });
    } else if (others && others.rate > 0 && ads.contactRate < others.rate * 0.5 && ads.visits >= 30) {
      add(3, {
        key: 'ads-weak',
        tone: 'warn',
        title: 'Google Ads convertit deux fois moins que le reste du site',
        detail: `${pct(ads.contactRate)} de contact pour les annonces, ${pct(others.rate)} pour les autres visites.`,
        tab: 'origines',
      });
    } else if (others && ads.contactRate >= others.rate && ads.contacts >= 3) {
      add(5, {
        key: 'ads-good',
        tone: 'good',
        title: `Google Ads : ${plural(ads.contacts, 'visite avec contact', 'visites avec contact')}`,
        detail: `${pct(ads.contactRate)} de contact, au moins aussi bien que les autres visites (${pct(others.rate)}).`,
        tab: 'origines',
      });
    }
  }

  const best = stats.sources
    .filter((row) => row.visits >= MIN_VISITS && row.contacts > 0)
    .sort((a, b) => b.contactRate - a.contactRate)[0];
  /* Pas deux constats sur Google Ads. */
  const adsAlreadySaid = found.some((item) => item.insight.key.startsWith('ads-'));
  if (best && !(best.src === 'google_ads' && adsAlreadySaid) && stats.sources.filter((row) => row.visits >= MIN_VISITS).length >= 2) {
    add(6, {
      key: 'best-source',
      tone: 'info',
      title: `Meilleure origine : ${best.label}`,
      detail: `${pct(best.contactRate)} de ses visiteurs prennent contact (${n(best.visits)} visites).`,
      tab: 'origines',
    });
  }

  const started = totals.formsStarted;
  const abandoned = Math.max(0, started - totals.submissions);
  if (started >= 3 && abandoned >= 2) {
    add(3, {
      key: 'forms-abandoned',
      tone: 'warn',
      title: `${plural(abandoned, 'formulaire commencé', 'formulaires commencés')} sans être envoyé${abandoned > 1 ? 's' : ''}`,
      detail: `Sur ${n(started)} commencés, ${n(totals.submissions)} envoyé${totals.submissions > 1 ? 's' : ''}. Un formulaire plus court ou un lien WhatsApp à côté peut récupérer ces clients.`,
      tab: 'contacts',
    });
  }

  const drop = stats.funnel
    .slice(1)
    .filter((step, index) => stats.funnel[index].count >= 10 && step.lost > 0)
    .sort((a, b) => b.lostRate - a.lostRate)[0];
  if (drop) {
    const before = stats.funnel[stats.funnel.findIndex((step) => step.key === drop.key) - 1];
    add(7, {
      key: 'funnel-drop',
      tone: 'info',
      title: `Plus grosse perte : ${pct(drop.lostRate)} entre « ${before.label} » et « ${drop.label} »`,
      detail: `${n(drop.lost)} visiteurs s'arrêtent à cette étape.`,
      tab: 'contacts',
    });
  }

  const ignored = stats.vehicles
    .filter((row) => row.visits >= MIN_VISITS && row.submissions === 0 && row.forms === 0 && row.whatsapp + row.calls === 0)
    .sort((a, b) => b.visits - a.visits)[0];
  if (ignored) {
    add(8, {
      key: 'vehicle-ignored',
      tone: 'info',
      title: `${ignored.label} : ${n(ignored.visits)} visites de la fiche, aucun contact`,
      detail: 'Le prix, les photos ou la disponibilité freinent peut-être sur ce modèle.',
      tab: 'voitures',
    });
  }

  const entry = stats.entries
    .filter((row) => row.visits >= 20 && row.bounceRate >= 70)
    .sort((a, b) => b.visits - a.visits)[0];
  if (entry) {
    add(9, {
      key: 'entry-bounce',
      tone: 'warn',
      title: `${pct(entry.bounceRate)} repartent dès la page « ${entry.label} »`,
      detail: `${n(entry.visits)} visites commencent par cette page ; la plupart ne vont pas plus loin.`,
      tab: 'pages',
    });
  }

  const { peak, contactPeak } = stats.heat;
  if (peak && totals.visits >= 30) {
    const contactText =
      contactPeak && contactPeak.contacts >= 2
        ? ` Les contacts arrivent surtout le ${WEEKDAYS[contactPeak.day].toLowerCase()} vers ${contactPeak.hour} h : soyez joignable sur WhatsApp à ce moment-là.`
        : '';
    const weekday = WEEKDAYS[peak.day].toLowerCase();
    const covered = stats.heat.days[peak.day] ?? 1;
    const amount =
      covered > 1
        ? `${peak.average.toLocaleString('fr-FR')} visite${peak.average >= 2 ? 's' : ''} en moyenne chaque ${weekday} à cette heure (${covered} ${weekday}s mesurés).`
        : `${plural(peak.visits, 'visite', 'visites')} sur ce créneau.`;
    add(10, {
      key: 'peak',
      tone: 'info',
      title: `Moment le plus fréquenté : le ${weekday} vers ${peak.hour} h`,
      detail: `${amount}${contactText}`,
      tab: 'visiteurs',
    });
  }

  if (stats.contactDelay.count >= 5 && stats.contactDelay.median !== null) {
    add(11, {
      key: 'delay',
      tone: 'info',
      title: `Les visiteurs prennent contact en ${formatDuration(stats.contactDelay.median)} (médiane)`,
      detail: "Temps entre l'arrivée sur le site et le premier WhatsApp, appel ou envoi de formulaire.",
      tab: 'contacts',
    });
  }

  const mobile = stats.devices.find((row) => row.key === 'mobile');
  /* Inutile quand la page est déjà filtrée sur un appareil ou sur un pays. */
  const deviceSegment = segment === 'mobile' || segment === 'desktop';
  const countrySegment = segment === 'maroc' || segment === 'etranger';
  if (mobile && !deviceSegment && totals.visits >= 30 && mobile.share >= 60) {
    add(12, {
      key: 'mobile',
      tone: 'info',
      title: `${pct(mobile.share)} des visites se font sur téléphone`,
      detail: "C'est l'affichage mobile qui compte d'abord : photos, prix et bouton WhatsApp visibles sans défiler.",
      tab: 'visiteurs',
    });
  }

  const abroad = stats.countries.filter((row) => row.key !== 'MA' && row.key !== 'inconnu');
  const abroadVisits = abroad.reduce((sum, row) => sum + row.visits, 0);
  const abroadShare = totals.visits ? Math.round((abroadVisits / totals.visits) * 1000) / 10 : 0;
  if (!countrySegment && totals.visits >= 30 && abroadShare >= 15 && abroad[0]) {
    add(13, {
      key: 'abroad',
      tone: 'info',
      title: `${pct(abroadShare)} des visiteurs sont à l'étranger`,
      detail: `${abroad[0].label} en tête (${n(abroad[0].visits)} visites) : des clients qui préparent leur voyage, souvent en français ou en anglais.`,
      tab: 'visiteurs',
    });
  }

  if (requests && requests.total >= 3 && requests.won + requests.lost >= 3) {
    add(4, {
      key: 'win-rate',
      tone: requests.winRate >= 50 ? 'good' : 'info',
      title: `${pct(requests.winRate)} des demandes traitées sont devenues des locations`,
      detail: `${n(requests.won)} gagnée${requests.won > 1 ? 's' : ''}, ${n(requests.lost)} refusée${requests.lost > 1 ? 's' : ''} ou annulée${requests.lost > 1 ? 's' : ''}.`,
      tab: 'contacts',
    });
  }

  return found
    .sort((a, b) => a.rank - b.rank)
    .slice(0, input.limit ?? 6)
    .map((item) => item.insight);
}
