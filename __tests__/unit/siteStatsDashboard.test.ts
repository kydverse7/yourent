import { describe, it, expect } from 'vitest';
import {
  EMPTY_RAW,
  PREVIOUS_FACETS,
  buildStatsPipeline,
  dayRangeText,
  isLive,
  parseCustomRange,
  parseSegment,
  parseTab,
  resolveCoverage,
  resolvePeriod,
  segmentMatch,
  shapeContactDelay,
  shapeHeat,
  shapeSources,
  shapeStats,
  shapeVehicles,
  slugTitle,
  toLiveVisitor,
  weekdayCounts,
  type RawStats,
  type SiteStats,
} from '@/lib/tracking/stats';
import { buildInsights, canCompare, compareStats, delta, othersThanAds } from '@/lib/tracking/insights';
import { buildRequestsPipeline, requestTone, shapeRequests, type RawRequests } from '@/lib/tracking/requests';

const NOW = new Date('2026-11-26T10:15:00Z'); // jeudi 26 novembre, 10 h 15 au Maroc (UTC+0)

function statsFrom(raw: Partial<RawStats>, period = resolvePeriod('7', NOW)): SiteStats {
  return shapeStats({ ...EMPTY_RAW, ...raw }, period);
}

describe('périodes : hier, dates choisies, période précédente', () => {
  it('aujourd’hui se compare à hier jusqu’à la même heure', () => {
    const today = resolvePeriod('today', NOW);
    expect(today.days).toBe(1);
    expect(today.previous.from.toISOString()).toBe('2026-11-25T00:00:00.000Z');
    expect(today.previous.to.getTime() - today.previous.from.getTime()).toBe(NOW.getTime() - today.from.getTime());
    expect(today.previous.buckets).toEqual(today.buckets);
    expect(today.previous.label).toBe('hier à la même heure');
  });

  it('hier : journée complète, 24 tranches horaires', () => {
    const yesterday = resolvePeriod('yesterday', NOW);
    expect(yesterday.granularity).toBe('hour');
    expect(yesterday.buckets).toHaveLength(24);
    expect(yesterday.from.toISOString()).toBe('2026-11-25T00:00:00.000Z');
    expect(yesterday.to.toISOString()).toBe('2026-11-25T23:59:59.999Z');
    expect(yesterday.first).toBe('2026-11-25');
    expect(yesterday.previous.label).toBe('avant-hier');
  });

  it('7 jours : la période précédente est la semaine d’avant, de même durée', () => {
    const week = resolvePeriod('7', NOW);
    expect(week.previous.buckets[0]).toBe('2026-11-13');
    expect(week.previous.buckets.at(-1)).toBe('2026-11-19');
    expect(week.previous.from.toISOString()).toBe('2026-11-13T00:00:00.000Z');
    expect(week.previous.to.getTime() - week.previous.from.getTime()).toBe(week.to.getTime() - week.from.getTime());
    expect(week.previous.label).toBe('du 13 nov. au 19 nov.');
    expect(week.previous.phrase).toBe('la période du 13 nov. au 19 nov.');
    expect(resolvePeriod('today', NOW).previous.phrase).toBe('hier à la même heure');
    expect(week.spanDays).toBeCloseTo(6.43, 1);
  });

  it('dates choisies : bornes incluses, dans la durée de conservation', () => {
    expect(parseCustomRange('2026-11-01', '2026-11-10', NOW)).toEqual({ from: '2026-11-01', to: '2026-11-10' });
    /* Inversées, futures, trop anciennes, impossibles. */
    expect(parseCustomRange('2026-11-10', '2026-11-01', NOW)).toEqual({ from: '2026-11-01', to: '2026-11-10' });
    expect(parseCustomRange('2026-11-20', '2026-12-31', NOW)).toEqual({ from: '2026-11-20', to: '2026-11-26' });
    expect(parseCustomRange('2025-01-01', '2026-09-01', NOW)?.from).toBe('2026-08-29');
    expect(parseCustomRange('2026-02-31', undefined, NOW)).toBeNull();
    expect(parseCustomRange('n’importe quoi', undefined, NOW)).toBeNull();
    expect(parseCustomRange(undefined, '2026-11-05', NOW)).toEqual({ from: '2026-11-05', to: '2026-11-05' });

    const range = resolvePeriod('custom', NOW, { from: '2026-11-01', to: '2026-11-10' });
    expect(range.days).toBe(10);
    expect(range.granularity).toBe('day');
    expect(range.buckets).toHaveLength(10);
    expect(range.to.toISOString()).toBe('2026-11-10T23:59:59.999Z');
    expect(range.previous.buckets[0]).toBe('2026-10-22');
    expect(range.label).toBe('du 1 nov. au 10 nov.');

    const oneDay = resolvePeriod('custom', NOW, { from: '2026-11-03', to: '2026-11-03' });
    expect(oneDay.granularity).toBe('hour');
    expect(oneDay.buckets).toHaveLength(24);
    /* Sans dates valides : 7 jours. */
    expect(resolvePeriod('custom', NOW, null).key).toBe('7');
  });

  it('textes des dates', () => {
    expect(dayRangeText('2026-11-26', '2026-11-26')).toBe('jeudi 26 novembre');
    expect(dayRangeText('2026-11-20', '2026-11-26')).toBe('du 20 nov. au 26 nov.');
  });
});

describe('segments et onglets', () => {
  it('lit les paramètres', () => {
    expect(parseSegment('ads')).toBe('ads');
    expect(parseSegment('constructor')).toBe('all');
    expect(parseTab('voitures')).toBe('voitures');
    expect(parseTab(undefined)).toBe('apercu');
  });

  it('condition MongoDB de chaque segment', () => {
    expect(segmentMatch('all')).toEqual({});
    expect(segmentMatch('ads')).toEqual({ src: 'google_ads' });
    expect(segmentMatch('social')).toEqual({ src: { $in: ['facebook', 'instagram', 'whatsapp'] } });
    expect(segmentMatch('maroc')).toEqual({ cc: 'MA' });
    expect(segmentMatch('etranger')).toEqual({ cc: { $type: 'string', $ne: 'MA' } });
  });

  it('le segment filtre la lecture ; la période précédente ne calcule que le nécessaire', () => {
    const period = resolvePeriod('7', NOW);
    const pipeline = buildStatsPipeline(period, { segment: 'mobile' });
    expect(pipeline[0]).toEqual({ $match: { at: { $gte: period.from, $lte: period.to }, dev: 'mobile' } });

    const previous = buildStatsPipeline({ ...period.previous, granularity: 'day' }, { facets: PREVIOUS_FACETS });
    const facet = (previous.at(-1) as { $facet: Record<string, unknown> }).$facet;
    expect(Object.keys(facet).sort()).toEqual(['funnel', 'series', 'sources', 'totals']);
    expect(JSON.stringify(previous)).not.toMatch(/\$out|\$merge/);
  });

  it('carte jour × heure et délai avant contact dans le pipeline (heure du Maroc, UTC)', () => {
    const pipeline = buildStatsPipeline(resolvePeriod('7', NOW));
    const facet = (pipeline.at(-1) as { $facet: Record<string, unknown> }).$facet;
    const heat = JSON.stringify(facet.heat);
    expect(heat).toContain('$dayOfWeek');
    expect(heat).toContain('"timezone":"UTC"');
    const project = JSON.stringify(pipeline[1]);
    expect(project).toContain('_fc');
    /* Contact daté par la confirmation de la demande, comme l'indicateur « demande envoyée ». */
    expect(project).toContain('"res"');
    expect(project).not.toContain('"submit"');
  });
});

describe('nouvelles mises en forme', () => {
  it('carte jour × heure : lundi d’abord, créneaux records', () => {
    const heat = shapeHeat([
      { _id: { d: 1, h: 10 }, visits: 3, contacts: 0 }, // dimanche
      { _id: { d: 2, h: 21 }, visits: 8, contacts: 1 }, // lundi
      { _id: { d: 3, h: 21 }, visits: 5, contacts: 3 }, // mardi
    ]);
    expect(heat.visits[6][10]).toBe(3);
    expect(heat.visits[0][21]).toBe(8);
    expect(heat.peak).toEqual({ day: 0, hour: 21, visits: 8, average: 8 });
    expect(heat.contactPeak).toEqual({ day: 1, hour: 21, contacts: 3, average: 3 });
    expect(heat.byHour[21]).toEqual({ visits: 13, contacts: 4 });
    expect(heat.byDay[6]).toMatchObject({ visits: 3, contacts: 0, avgVisits: 3 });
    expect(shapeHeat([]).peak).toBeNull();
  });

  it('carte jour × heure : moyennes par jour de la semaine couvert', () => {
    /* Deux lundis mesurés contre un seul mardi ; le mercredi n'est pas couvert. */
    const heat = shapeHeat(
      [
        { _id: { d: 2, h: 21 }, visits: 10, contacts: 2 }, // lundi
        { _id: { d: 3, h: 21 }, visits: 6, contacts: 0 }, // mardi
      ],
      [2, 1, 0, 1, 1, 1, 1],
    );
    expect(heat.avgVisits[0][21]).toBe(5);
    expect(heat.avgVisits[1][21]).toBe(6);
    /* Le mardi l'emporte en moyenne, même avec moins de visites au total. */
    expect(heat.peak).toEqual({ day: 1, hour: 21, visits: 6, average: 6 });
    expect(heat.byDay[0]).toMatchObject({ visits: 10, avgVisits: 5, avgContacts: 1 });
    expect(heat.days[2]).toBe(0);
    expect(heat.max.visits).toBe(6);
  });

  it('jours de la semaine et partie de la période couverte par la mesure', () => {
    expect(weekdayCounts('2026-11-02', '2026-11-30')).toEqual([5, 4, 4, 4, 4, 4, 4]); // du lundi 2 au lundi 30
    expect(weekdayCounts('2026-11-27', '2026-11-26')).toEqual([0, 0, 0, 0, 0, 0, 0]);

    const month = resolvePeriod('30', NOW);
    const started = new Date('2026-11-20T19:14:00Z');
    const coverage = resolveCoverage(month, started);
    expect(coverage).toMatchObject({ partial: true, first: '2026-11-20', firstBucket: 23 });
    expect(coverage.spanDays).toBeCloseTo(5.63, 1);
    expect(coverage.weekdays).toEqual([1, 1, 1, 1, 1, 1, 1]);

    /* Mesure plus ancienne que la période : tout est couvert. */
    expect(resolveCoverage(month, new Date('2026-09-01T00:00:00Z'))).toMatchObject({ partial: false, firstBucket: 0, spanDays: month.spanDays });
    /* Journée en cours, mesure lancée à 9 h. */
    expect(resolveCoverage(resolvePeriod('today', NOW), new Date('2026-11-26T09:05:00Z')).firstBucket).toBe(9);
    /* Dates choisies avant le début de la mesure. */
    const before = resolveCoverage(resolvePeriod('custom', NOW, { from: '2026-11-01', to: '2026-11-05' }), started);
    expect(before.firstBucket).toBe(5);
    expect(before.weekdays).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('délai avant le premier contact : médiane et tranches', () => {
    const delay = shapeContactDelay([{ d: 20_000 }, { d: 90_000 }, { d: 400_000 }, { d: 2_000_000 }, { d: -5 }]);
    expect(delay.count).toBe(4);
    expect(delay.median).toBe(245);
    expect(delay.buckets.map((bucket) => bucket.count)).toEqual([1, 1, 0, 1, 1]);
    expect(shapeContactDelay([]).median).toBeNull();
  });

  it('durées et profondeur : toutes les tranches, même vides', () => {
    const stats = statsFrom({
      totals: [{ visits: 10, contacts: 2, subs: 0, pageviews: 20, ads: 0, wa: 2, tel: 0, waVisits: 2, telVisits: 0, forms: 0, bounces: 5, duration: 300 }],
      durations: [
        { _id: 0, visits: 5, contacts: 0 },
        { _id: 'more', visits: 5, contacts: 2 },
      ],
      depth: [{ _id: 0, visits: 10, contacts: 2 }],
    });
    expect(stats.durations).toHaveLength(6);
    expect(stats.durations[0]).toMatchObject({ label: 'Moins de 10 s', visits: 5, share: 50, contactRate: 0 });
    expect(stats.durations[5]).toMatchObject({ label: 'Plus de 10 min', visits: 5, contactRate: 40 });
    expect(stats.depth).toHaveLength(5);
    expect(stats.depth[0]).toMatchObject({ label: '1 page', share: 100 });
  });

  it('voitures : WhatsApp et appels comptés depuis l’adresse de la fiche', () => {
    const rows = shapeVehicles(
      [{ _id: 'range-rover-sport', views: 12, visits: 10 }],
      [
        { _id: { k: 'wa', p: '/en/catalogue/range-rover-sport' }, count: 3 },
        { _id: { k: 'tel', p: '/catalogue/range-rover-sport' }, count: 1 },
        { _id: { k: 'res', v: 'range-rover-sport', p: null }, count: 2 },
        { _id: { k: 'wa', p: '/' }, count: 9 },
      ],
    );
    expect(rows).toEqual([
      expect.objectContaining({ slug: 'range-rover-sport', label: 'Range Rover Sport', whatsapp: 3, calls: 1, submissions: 2, requestRate: 20 }),
    ]);
    expect(slugTitle('mercedes-c-220')).toBe('Mercedes C 220');
  });

  it('origines : rebond, durée et pages par visite', () => {
    const [ads, google] = shapeSources(
      [
        { _id: { src: 'google', sd: null }, visits: 10, contacts: 1, subs: 0, wa: 1, tel: 0, pageviews: 25, bounces: 4, duration: 600 },
        { _id: { src: 'google_ads', sd: null }, visits: 4, contacts: 1, subs: 1, wa: 0, tel: 1, pageviews: 4, bounces: 4, duration: 40 },
      ],
      14,
    );
    expect(ads).toMatchObject({ src: 'google_ads', bounceRate: 100, avgDuration: 10, pagesPerVisit: 1 });
    expect(google).toMatchObject({ bounceRate: 40, avgDuration: 60, pagesPerVisit: 2.5 });
  });

  it('visiteur en ce moment', () => {
    expect(isLive(new Date(NOW.getTime() - 60_000), NOW)).toBe(true);
    expect(isLive(new Date(NOW.getTime() - 6 * 60_000), NOW)).toBe(false);
    expect(isLive(null, NOW)).toBe(false);
    const visitor = toLiveVisitor({
      _id: 'AbCdEfGhIjKlMnOp',
      at: NOW,
      src: 'google_ads',
      entry: '/',
      dev: 'mobile',
      cc: 'FR',
      city: 'Paris',
      pv: 2,
      pages: [
        { n: 1, p: '/catalogue/audi-q3' },
        { n: 0, p: '/' },
      ],
      fl: { wa: true },
    });
    expect(visitor).toMatchObject({ page: '/catalogue/audi-q3', source: 'Google Ads', device: 'Mobile', place: 'Paris, France', contact: true });
  });
});

describe('comparaison avec la période précédente', () => {
  it('écarts en % et en points', () => {
    expect(delta(120, 100)).toEqual({ previous: 100, diff: 20, pct: 20 });
    expect(delta(5, 0)).toEqual({ previous: 0, diff: 5, pct: null });
    expect(delta(2.5, 4)).toMatchObject({ diff: -1.5, pct: -37.5 });
  });

  it('comparaison seulement si la période précédente est couverte par la mesure', () => {
    const start = new Date('2026-11-20T12:00:00Z');
    expect(canCompare(new Date('2026-11-21T00:00:00Z'), start)).toBe(true);
    expect(canCompare(new Date('2026-11-19T23:00:00Z'), start)).toBe(false);
    expect(canCompare(new Date('2026-11-21T00:00:00Z'), null)).toBe(false);
  });

  it('totaux, origines et série alignée', () => {
    const totals = (visits: number, contacts: number) => [
      { visits, contacts, subs: 0, pageviews: visits * 2, ads: 0, wa: contacts, tel: 0, waVisits: contacts, telVisits: 0, forms: 0, bounces: 0, duration: 0 },
    ];
    const current = statsFrom({
      totals: totals(120, 12),
      sources: [{ _id: { src: 'google', sd: null }, visits: 120, contacts: 12, subs: 0, wa: 12, tel: 0 }],
      series: [{ _id: '2026-11-26', visits: 120, contacts: 12, subs: 0, pageviews: 240, ads: 0 }],
    });
    const previous = statsFrom(
      {
        totals: totals(100, 5),
        sources: [{ _id: { src: 'google', sd: null }, visits: 80, contacts: 5, subs: 0, wa: 5, tel: 0 }],
        series: [{ _id: '2026-11-19', visits: 100, contacts: 5, subs: 0, pageviews: 200, ads: 0 }],
      },
      { ...resolvePeriod('7', NOW), buckets: resolvePeriod('7', NOW).previous.buckets },
    );
    const comparison = compareStats(current, previous, 'la semaine d’avant');
    expect(comparison.totals.visits.pct).toBe(20);
    expect(comparison.totals.contactRate.diff).toBe(5);
    expect(comparison.sources.google.pct).toBe(50);
    expect(comparison.series.at(-1)?.visits).toBe(100);
  });
});

describe('demandes du site (réservations « public »)', () => {
  it('lecture seule de la période, canal public', () => {
    const range = { from: new Date('2026-11-20T00:00:00Z'), to: new Date('2026-11-26T00:00:00Z') };
    const pipeline = buildRequestsPipeline(range);
    expect(pipeline[0]).toEqual({ $match: { canal: 'public', createdAt: { $gte: range.from, $lte: range.to } } });
    expect(JSON.stringify(pipeline)).not.toMatch(/\$out|\$merge/);
  });

  it('statuts, montants, modèles et dernières demandes', () => {
    const raw: RawRequests = {
      byStatus: [
        { _id: 'en_attente', count: 2, amount: 6000 },
        { _id: 'confirmee', count: 3, amount: 15000 },
        { _id: 'terminee', count: 1, amount: 4000 },
        { _id: 'refusee', count: 1, amount: 2000 },
      ],
      byVehicle: [
        { _id: 'a1', count: 4, won: 3 },
        { _id: 'a2', count: 2, won: 1 },
        { _id: 'zz', count: 1, won: 0 },
      ],
      timing: [{ n: 7, days: 42, lead: 21 }],
      latest: [
        {
          _id: 'r1',
          createdAt: new Date('2026-11-25T09:00:00Z'),
          statut: 'en_attente',
          debutAt: new Date('2026-12-01T09:00:00Z'),
          finAt: new Date('2026-12-06T09:00:00Z'),
          vehicle: 'a1',
          amount: 3000,
        },
      ],
    };
    const vehicles = new Map([
      ['a1', { slug: 'dacia-duster', label: 'Dacia Duster' }],
      ['a2', { slug: 'dacia-duster', label: 'Dacia Duster' }],
    ]);
    const requests = shapeRequests(raw, vehicles, 4);
    expect(requests).toMatchObject({ total: 7, pending: 2, won: 4, lost: 1, winRate: 80, avgDays: 6, avgLeadDays: 3, previousTotal: 4 });
    expect(requests.amount).toEqual({ total: 27000, won: 19000, pending: 6000 });
    /* Deux véhicules du même modèle sont réunis. */
    expect(requests.models[0]).toEqual({ slug: 'dacia-duster', label: 'Dacia Duster', count: 6, won: 4 });
    expect(requests.models[1]).toMatchObject({ label: 'Véhicule supprimé' });
    expect(requests.latest[0]).toMatchObject({ vehicle: 'Dacia Duster', days: 5, statusLabel: 'En attente', tone: 'pending' });
    expect(requestTone('annulee')).toBe('lost');
  });
});

describe('À retenir', () => {
  const base = () =>
    statsFrom({
      totals: [{ visits: 200, contacts: 10, subs: 2, pageviews: 400, ads: 40, wa: 8, tel: 2, waVisits: 8, telVisits: 2, forms: 6, bounces: 80, duration: 12000 }],
      funnel: [{ visits: 200, browse: 120, vehicle: 80, form: 6, sub: 2 }],
      sources: [
        { _id: { src: 'google_ads', sd: null }, visits: 40, contacts: 0, subs: 0, wa: 0, tel: 0 },
        { _id: { src: 'google', sd: null }, visits: 120, contacts: 9, subs: 2, wa: 7, tel: 2 },
        { _id: { src: 'direct', sd: null }, visits: 40, contacts: 1, subs: 0, wa: 1, tel: 0 },
      ],
      devices: [{ _id: 'mobile', visits: 160, contacts: 8, subs: 1 }],
      vehicleViews: [{ _id: 'porsche-macan', views: 40, visits: 30 }],
      heat: [{ _id: { d: 3, h: 21 }, visits: 30, contacts: 3 }],
    });

  it('du plus urgent au plus anecdotique, sans doublon', () => {
    const insights = buildInsights({
      stats: base(),
      comparison: null,
      requests: shapeRequests({ byStatus: [{ _id: 'en_attente', count: 2, amount: 5000 }], byVehicle: [], timing: [], latest: [] }, new Map(), null),
      limit: 20,
    });
    const keys = insights.map((insight) => insight.key);
    expect(keys[0]).toBe('pending');
    expect(keys).toContain('ads-no-contact');
    expect(keys).toContain('forms-abandoned');
    expect(keys).toContain('vehicle-ignored');
    expect(keys).toContain('mobile');
    expect(keys).toContain('peak');
    expect(new Set(keys).size).toBe(keys.length);
    expect(insights.find((insight) => insight.key === 'vehicle-ignored')?.title).toContain('Porsche Macan');
    expect(insights.find((insight) => insight.key === 'peak')?.title).toContain('mardi vers 21 h');
  });

  it('tient compte du segment de la page', () => {
    const stats = base();
    const all = buildInsights({ stats, comparison: null, requests: null, limit: 20 }).map((insight) => insight.key);
    expect(all).toContain('mobile');
    const mobile = buildInsights({ stats, comparison: null, requests: null, segment: 'mobile', limit: 20 }).map((insight) => insight.key);
    expect(mobile).not.toContain('mobile');
  });

  it('Google Ads comparé aux autres visites, pas à une moyenne qui l’inclut', () => {
    const stats = base();
    /* 200 visites dont 40 Google Ads sans contact : 10 contacts sur 160 autres visites. */
    expect(othersThanAds(stats)).toEqual({ visits: 160, contacts: 10, rate: 6.3 });
    const onlyAds = statsFrom({
      totals: [{ visits: 40, contacts: 0, subs: 0, pageviews: 40, ads: 40, wa: 0, tel: 0, waVisits: 0, telVisits: 0, forms: 0, bounces: 40, duration: 0 }],
      sources: [{ _id: { src: 'google_ads', sd: null }, visits: 40, contacts: 0, subs: 0, wa: 0, tel: 0 }],
    });
    expect(othersThanAds(onlyAds)).toBeNull();
  });

  it('rien à dire sur une période presque vide', () => {
    expect(buildInsights({ stats: statsFrom({}), comparison: null, requests: null })).toEqual([]);
  });

  it('évolution des visites quand la comparaison existe', () => {
    const current = base();
    const previous = statsFrom({
      totals: [{ visits: 100, contacts: 2, subs: 0, pageviews: 150, ads: 0, wa: 2, tel: 0, waVisits: 2, telVisits: 0, forms: 0, bounces: 50, duration: 5000 }],
    });
    const insights = buildInsights({ stats: current, comparison: compareStats(current, previous, 'la semaine d’avant'), requests: null, limit: 20 });
    const trend = insights.find((insight) => insight.key === 'visits-trend');
    expect(trend).toMatchObject({ tone: 'good', title: 'Visites en hausse de 100 %' });
    expect(insights.find((insight) => insight.key === 'contact-trend')).toMatchObject({ tone: 'good' });
  });
});
