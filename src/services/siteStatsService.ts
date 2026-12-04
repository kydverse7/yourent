import type { PipelineStage } from 'mongoose';
import { connectDB } from '@/lib/db';
import { getFleetModels } from '@/lib/seo/fleet';
import { toModelSlug } from '@/lib/utils';
import { Reservation } from '@/models/Reservation';
import { SiteVisit, type ISiteVisit } from '@/models/SiteVisit';
import { Vehicle } from '@/models/Vehicle';
import { buildRequestsPipeline, shapeRequests, type RawRequests, type SiteRequests, type VehicleInfo } from '@/lib/tracking/requests';
import {
  EMPTY_RAW,
  LIVE_WINDOW_MS,
  PREVIOUS_FACETS,
  STATS_TIMEZONE,
  VISITS_PAGE_SIZE,
  buildStatsPipeline,
  dayKey,
  shapeStats,
  slugTitle,
  startOfDay,
  toLiveVisitor,
  toVisitRow,
  visitsFilter,
  type LiveSnapshot,
  type RawStats,
  type ResolvedPeriod,
  type Segment,
  type SiteStats,
  type VisitFilter,
  type VisitRow,
} from '@/lib/tracking/stats';

/**
 * Lecture seule des visites du site public et des demandes reçues, pour la page Statistiques du back-office.
 * Aucune écriture : agrégations de la période et listes paginées.
 */

async function aggregateStats(
  range: { from: Date; to: Date },
  period: ResolvedPeriod,
  options: Parameters<typeof buildStatsPipeline>[1],
  buckets: string[],
  weekdays?: number[],
): Promise<SiteStats> {
  await connectDB();
  const pipeline = buildStatsPipeline({ ...range, granularity: period.granularity }, options);
  const [raw] = await SiteVisit.aggregate<RawStats>(pipeline as unknown as PipelineStage[]).allowDiskUse(true);
  return shapeStats({ ...EMPTY_RAW, ...(raw ?? {}) }, { buckets, granularity: period.granularity }, { weekdays });
}

/** Statistiques de la période ; `weekdays` : jours de la semaine couverts par la mesure (moyennes jour × heure). */
export async function getSiteStats(period: ResolvedPeriod, segment: Segment = 'all', weekdays?: number[]): Promise<SiteStats> {
  return aggregateStats(period, period, { segment }, period.buckets, weekdays);
}

/** Période précédente de même durée : seulement ce qui sert à la comparaison. */
export async function getPreviousStats(period: ResolvedPeriod, segment: Segment = 'all'): Promise<SiteStats> {
  return aggregateStats(period.previous, period, { segment, facets: PREVIOUS_FACETS }, period.previous.buckets);
}

/** Date de la plus ancienne visite conservée (début de la mesure, ou limite de conservation). */
export async function getDataSince(): Promise<Date | null> {
  await connectDB();
  const first = await SiteVisit.findOne({}, { at: 1 }).sort({ at: 1 }).lean<Pick<ISiteVisit, 'at'>>();
  return first?.at ? new Date(first.at) : null;
}

export interface RecentVisits {
  rows: VisitRow[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
}

export async function getRecentVisits(
  period: ResolvedPeriod,
  filter: VisitFilter,
  page: number,
  segment: Segment = 'all',
): Promise<RecentVisits> {
  await connectDB();
  const query = visitsFilter(period, filter, segment);
  const total = await SiteVisit.countDocuments(query);
  const pages = Math.max(1, Math.ceil(total / VISITS_PAGE_SIZE));
  const current = Math.min(page, pages);
  const docs = await SiteVisit.find(query)
    .sort({ at: -1 })
    .skip((current - 1) * VISITS_PAGE_SIZE)
    .limit(VISITS_PAGE_SIZE)
    .lean<ISiteVisit[]>();
  return { rows: docs.map(toVisitRow), total, page: current, pages, pageSize: VISITS_PAGE_SIZE };
}

/** Nom lisible de chaque modèle de la flotte (« dacia-duster » ⇒ « Dacia Duster »). */
export async function getModelNames(): Promise<Map<string, string>> {
  const models = await getFleetModels();
  return new Map(models.map((model) => [model.slug, `${model.marque} ${model.modele}`]));
}

/** Demandes de réservation envoyées par le site pendant la période, et nombre sur la période précédente. */
export async function getSiteRequests(period: ResolvedPeriod, modelNames: Map<string, string>): Promise<SiteRequests> {
  await connectDB();
  const [[raw], previousTotal] = await Promise.all([
    Reservation.aggregate<RawRequests>(buildRequestsPipeline(period) as unknown as PipelineStage[]),
    Reservation.countDocuments({ canal: 'public', createdAt: { $gte: period.previous.from, $lte: period.previous.to } }),
  ]);
  const data: RawRequests = raw ?? { byStatus: [], byVehicle: [], timing: [], latest: [] };

  const ids = [...new Set([...data.byVehicle.map((row) => String(row._id)), ...data.latest.map((row) => String(row.vehicle))])].filter(
    (id) => /^[a-f0-9]{24}$/i.test(id),
  );
  const vehicles = ids.length
    ? await Vehicle.find({ _id: { $in: ids } }).select('marque modele').lean<{ _id: unknown; marque?: string; modele?: string }[]>()
    : [];
  const info = new Map<string, VehicleInfo>();
  for (const vehicle of vehicles) {
    const slug = vehicle.marque && vehicle.modele ? toModelSlug(vehicle.marque, vehicle.modele) : 'inconnu';
    info.set(String(vehicle._id), {
      slug,
      label: modelNames.get(slug) ?? ([vehicle.marque, vehicle.modele].filter(Boolean).join(' ') || slugTitle(slug)),
    });
  }
  return shapeRequests(data, info, previousTotal);
}

const LIVE_CLOCK = new Intl.DateTimeFormat('fr-FR', { timeZone: STATS_TIMEZONE, hour: '2-digit', minute: '2-digit' });

/** Visiteurs présents dans les 5 dernières minutes, et bilan de la journée. */
export async function getLiveSnapshot(now: Date): Promise<LiveSnapshot> {
  await connectDB();
  const since = new Date(now.getTime() - LIVE_WINDOW_MS);
  const todayStart = startOfDay(dayKey(now));
  const liveQuery = { at: { $gte: new Date(now.getTime() - 6 * 3600_000) }, last: { $gte: since } };
  const [docs, count, visits, contacts] = await Promise.all([
    /* Une visite dure rarement plus de quelques heures : l'index sur `at` borne la lecture. */
    SiteVisit.find(liveQuery).sort({ last: -1 }).limit(30).lean<ISiteVisit[]>(),
    SiteVisit.countDocuments(liveQuery),
    SiteVisit.countDocuments({ at: { $gte: todayStart } }),
    SiteVisit.countDocuments({ at: { $gte: todayStart }, $or: [{ 'fl.wa': true }, { 'fl.tel': true }, { 'fl.sub': true }] }),
  ]);
  return { at: now.toISOString(), clock: LIVE_CLOCK.format(now), count, visitors: docs.map(toLiveVisitor), today: { visits, contacts } };
}
