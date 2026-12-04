import type { Comparison, Insight } from '@/lib/tracking/insights';
import type { SiteRequests } from '@/lib/tracking/requests';
import type { Coverage, LiveSnapshot, ResolvedPeriod, Segment, SiteStats } from '@/lib/tracking/stats';

/** Tout ce que les onglets affichent, calculé une fois par la page. */
export interface StatsView {
  stats: SiteStats;
  /** Null si la période précédente n'est pas couverte par la mesure. */
  comparison: Comparison | null;
  /** Null si la lecture des réservations a échoué. */
  requests: SiteRequests | null;
  insights: Insight[];
  period: ResolvedPeriod;
  /** Partie de la période couverte par la mesure (début de la collecte en cours de période). */
  coverage: Coverage;
  segment: Segment;
  live: LiveSnapshot | null;
}
