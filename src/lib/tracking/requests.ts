import { percent } from './stats';

/**
 * Demandes de réservation reçues par le site (réservations « canal public » du back-office).
 * Ce sont les vraies demandes, avec leur suite (confirmée, refusée...) : elles complètent la mesure d'audience,
 * qui ne voit que les visites. Fonctions pures, testées sur des données en mémoire.
 */

export const REQUEST_STATUSES = ['en_attente', 'confirmee', 'en_cours', 'terminee', 'refusee', 'annulee'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  refusee: 'Refusée',
  annulee: 'Annulée',
};

/** Demandes devenues des locations, et demandes perdues. */
export const WON_STATUSES: readonly string[] = ['confirmee', 'en_cours', 'terminee'];
export const LOST_STATUSES: readonly string[] = ['refusee', 'annulee'];

export type RequestTone = 'pending' | 'won' | 'lost';

export function requestTone(status: string): RequestTone {
  if (WON_STATUSES.includes(status)) return 'won';
  if (LOST_STATUSES.includes(status)) return 'lost';
  return 'pending';
}

const DAY_MS = 86_400_000;

/** Lecture des demandes créées pendant la période (aucune écriture). */
export function buildRequestsPipeline(range: { from: Date; to: Date }): Record<string, unknown>[] {
  const days = { $max: [1, { $ceil: { $divide: [{ $subtract: ['$finAt', '$debutAt'] }, DAY_MS] } }] };
  const lead = { $max: [0, { $divide: [{ $subtract: ['$debutAt', '$createdAt'] }, DAY_MS] }] };
  return [
    { $match: { canal: 'public', createdAt: { $gte: range.from, $lte: range.to } } },
    {
      $facet: {
        byStatus: [{ $group: { _id: '$statut', count: { $sum: 1 }, amount: { $sum: { $ifNull: ['$prix.totalEstime', 0] } } } }],
        byVehicle: [
          {
            $group: {
              _id: '$vehicle',
              count: { $sum: 1 },
              won: { $sum: { $cond: [{ $in: ['$statut', WON_STATUSES] }, 1, 0] } },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 40 },
        ],
        timing: [{ $group: { _id: null, n: { $sum: 1 }, days: { $sum: days }, lead: { $sum: lead } } }],
        latest: [
          { $sort: { createdAt: -1 } },
          { $limit: 8 },
          { $project: { createdAt: 1, statut: 1, debutAt: 1, finAt: 1, vehicle: 1, amount: '$prix.totalEstime' } },
        ],
      },
    },
  ];
}

export interface RawRequests {
  byStatus: { _id: string; count: number; amount: number }[];
  byVehicle: { _id: unknown; count: number; won: number }[];
  timing: { n: number; days: number; lead: number }[];
  latest: { _id: unknown; createdAt: Date; statut: string; debutAt: Date; finAt: Date; vehicle?: unknown; amount?: number }[];
}

export interface VehicleInfo {
  slug: string;
  label: string;
}

export interface SiteRequests {
  total: number;
  pending: number;
  won: number;
  lost: number;
  /** Demandes devenues des locations / demandes tranchées (gagnées + perdues), en %. */
  winRate: number;
  amount: { total: number; won: number; pending: number };
  /** Durée moyenne demandée (jours) et délai moyen entre la demande et le départ (jours). */
  avgDays: number | null;
  avgLeadDays: number | null;
  byStatus: { key: string; label: string; count: number; amount: number; tone: RequestTone }[];
  models: { slug: string; label: string; count: number; won: number }[];
  latest: {
    id: string;
    createdAt: string;
    vehicle: string;
    debutAt: string;
    finAt: string;
    days: number;
    amount: number;
    status: string;
    statusLabel: string;
    tone: RequestTone;
  }[];
  /** Demandes de la période précédente (null si inconnue). */
  previousTotal: number | null;
}

export function shapeRequests(
  raw: RawRequests,
  vehicles: Map<string, VehicleInfo>,
  previousTotal: number | null,
): SiteRequests {
  const byStatus = REQUEST_STATUSES.map((status) => {
    const row = raw.byStatus.find((item) => item._id === status);
    return {
      key: status,
      label: REQUEST_STATUS_LABELS[status],
      count: row?.count ?? 0,
      amount: Math.round(row?.amount ?? 0),
      tone: requestTone(status),
    };
  });
  const sumBy = (tone: RequestTone, field: 'count' | 'amount') =>
    byStatus.filter((row) => row.tone === tone).reduce((total, row) => total + row[field], 0);

  const total = raw.byStatus.reduce((sum, row) => sum + row.count, 0);
  const won = sumBy('won', 'count');
  const lost = sumBy('lost', 'count');
  const timing = raw.timing[0];

  /* Plusieurs véhicules d'un même modèle : on regroupe par modèle. */
  const models = new Map<string, { slug: string; label: string; count: number; won: number }>();
  for (const row of raw.byVehicle) {
    const info = vehicles.get(String(row._id)) ?? { slug: 'inconnu', label: 'Véhicule supprimé' };
    const current = models.get(info.slug) ?? { ...info, count: 0, won: 0 };
    current.count += row.count;
    current.won += row.won;
    models.set(info.slug, current);
  }

  return {
    total,
    pending: sumBy('pending', 'count'),
    won,
    lost,
    winRate: percent(won, won + lost),
    amount: {
      total: byStatus.reduce((sum, row) => sum + row.amount, 0),
      won: sumBy('won', 'amount'),
      pending: sumBy('pending', 'amount'),
    },
    avgDays: timing?.n ? Math.round((timing.days / timing.n) * 10) / 10 : null,
    avgLeadDays: timing?.n ? Math.round((timing.lead / timing.n) * 10) / 10 : null,
    byStatus,
    models: [...models.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    latest: raw.latest.map((row) => {
      const debut = new Date(row.debutAt);
      const fin = new Date(row.finAt);
      return {
        id: String(row._id),
        createdAt: new Date(row.createdAt).toISOString(),
        vehicle: vehicles.get(String(row.vehicle))?.label ?? 'Véhicule supprimé',
        debutAt: debut.toISOString(),
        finAt: fin.toISOString(),
        days: Math.max(1, Math.ceil((fin.getTime() - debut.getTime()) / DAY_MS)),
        amount: Math.round(row.amount ?? 0),
        status: row.statut,
        statusLabel: REQUEST_STATUS_LABELS[row.statut as RequestStatus] ?? row.statut,
        tone: requestTone(row.statut),
      };
    }),
    previousTotal,
  };
}
