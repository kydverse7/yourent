import { ChartColumn, MousePointerClick } from 'lucide-react';
import { VISIT_RETENTION_DAYS } from '@/lib/tracking/ingest';
import { buildInsights, canCompare, compareStats } from '@/lib/tracking/insights';
import {
  PERIOD_LABELS,
  PRESET_PERIODS,
  SEGMENTS,
  STATS_TABS,
  STATS_TIMEZONE,
  dayKey,
  oldestDay,
  parseCustomRange,
  parsePage,
  parsePeriod,
  parseSegment,
  parseVisitFilter,
  resolveCoverage,
  resolvePeriod,
  type Segment,
  type StatsTab,
  type VisitFilter,
} from '@/lib/tracking/stats';
import {
  getDataSince,
  getLiveSnapshot,
  getModelNames,
  getPreviousStats,
  getRecentVisits,
  getSiteRequests,
  getSiteStats,
} from '@/services/siteStatsService';
import { RecentVisits } from './RecentVisits';
import { CustomRangePicker, PendingArea, PendingHint, QueryPill, SegmentSelect, StatsNavProvider, StatsTabs, type TabDef } from './StatsNav';
import { Panel } from './StatsUi';
import { TabAudience } from './TabAudience';
import { TabContacts } from './TabContacts';
import { TabOverview } from './TabOverview';
import { TabPages } from './TabPages';
import { TabSources } from './TabSources';
import { TabVehicles } from './TabVehicles';
import type { StatsView } from './types';

export type SearchParams = Record<string, string | string[] | undefined>;

const longDate = new Intl.DateTimeFormat('fr-FR', { timeZone: STATS_TIMEZONE, day: 'numeric', month: 'long' });

/** Valeur d'une promesse réglée, ou null (avec une trace) si la lecture a échoué. */
function settled<T>(result: PromiseSettledResult<T>, what: string): T | null {
  if (result.status === 'fulfilled') return result.value;
  console.error(`[statistiques] ${what} : lecture impossible`, result.reason);
  return null;
}

/** Écran complet de la page Statistiques (l'accès est contrôlé par la page). */
export async function StatsScreen({ params }: { params: SearchParams }) {
  const now = new Date();
  const requestedPeriod = parsePeriod(params.p);
  const custom = requestedPeriod === 'custom' ? parseCustomRange(params.du, params.au, now) : null;
  const periodKey = requestedPeriod === 'custom' && !custom ? '7' : requestedPeriod;
  const period = resolvePeriod(periodKey, now, custom);
  const segment = parseSegment(params.s);
  const filter = parseVisitFilter(params.vf);
  const page = parsePage(params.vp);

  /* Liens de la liste des visites : ils restent dans l'onglet Visites. */
  const visitsHref = ({ vf = filter, vp = 1 }: { vf?: VisitFilter; vp?: number }) => {
    const query = new URLSearchParams();
    if (periodKey !== '7') query.set('p', periodKey);
    if (custom) {
      query.set('du', custom.from);
      query.set('au', custom.to);
    }
    if (segment !== 'all') query.set('s', segment);
    query.set('t', 'visites');
    if (vf !== 'all') query.set('vf', vf);
    if (vp > 1) query.set('vp', String(vp));
    return `/statistiques?${query.toString()}`;
  };

  /*
   * D'abord le début de la mesure (lecture indexée, très courte) : il dit quelle part de la période est couverte,
   * pour les moyennes par jour de la semaine, le coût Google Ads et la comparaison.
   */
  const dataSince = await getDataSince().catch((error: unknown) => {
    console.error('[statistiques] début de la mesure : lecture impossible', error);
    return null;
  });
  const coverage = resolveCoverage(period, dataSince);

  /* Puis toutes les lectures en parallèle ; seules les statistiques de la période sont indispensables. */
  const namesPromise = getModelNames();
  const [statsResult, previousResult, visitsResult, liveResult, requestsResult, namesResult] = await Promise.allSettled([
    getSiteStats(period, segment, coverage.weekdays),
    getPreviousStats(period, segment),
    getRecentVisits(period, filter, page, segment),
    getLiveSnapshot(now),
    namesPromise.then((names) => getSiteRequests(period, names)),
    namesPromise,
  ]);

  const stats = settled(statsResult, 'période');
  const previous = settled(previousResult, 'période précédente');
  const visits = settled(visitsResult, 'visites récentes');
  const live = settled(liveResult, 'en direct');
  const requests = settled(requestsResult, 'demandes du site');
  const names = settled(namesResult, 'noms des modèles');

  let view: StatsView | null = null;
  let comparisonNote: string | null = null;

  if (stats) {
    /* Noms des modèles tels qu'affichés sur le site. */
    if (names) for (const row of stats.vehicles) row.label = names.get(row.slug) ?? row.label;

    const comparable = !!previous && canCompare(period.previous.from, dataSince);
    const comparison = comparable ? compareStats(stats, previous, period.previous.label) : null;
    if (!previous) {
      comparisonNote = 'Comparaison avec la période précédente indisponible : sa lecture a échoué.';
    } else if (!comparison && dataSince) {
      const retentionLimit = now.getTime() - VISIT_RETENTION_DAYS * 86_400_000;
      comparisonNote =
        period.previous.from.getTime() < retentionLimit
          ? `Pas de comparaison avec la période précédente : les visites ne sont gardées que ${VISIT_RETENTION_DAYS} jours.`
          : `Pas encore de comparaison avec la période précédente (${period.previous.label}) : la mesure a commencé le ${longDate.format(dataSince)}.`;
    }
    view = {
      stats,
      comparison,
      requests,
      insights: buildInsights({ stats, comparison, requests, segment }),
      period,
      coverage,
      segment,
      live,
    };
  }

  const tabs: TabDef[] = (Object.keys(STATS_TABS) as StatsTab[]).map((key) => ({
    key,
    label: STATS_TABS[key],
    badge:
      key === 'contacts' && requests && requests.pending > 0
        ? String(requests.pending)
        : key === 'visites' && stats
          ? new Intl.NumberFormat('fr-FR').format(stats.totals.visits)
          : undefined,
  }));

  const segmentLabel = segment === 'all' ? null : SEGMENTS[segment];

  return (
    <StatsNavProvider>
      <div className="space-y-6 animate-slide-up">
        <div className="lux-page-head">
          <div className="min-w-0">
            <span className="lux-eyebrow mb-3">
              <ChartColumn className="h-3.5 w-3.5" /> audience du site
            </span>
            <h1 className="text-3xl font-bold text-cream">Statistiques</h1>
            <p className="mt-2 max-w-2xl text-sm text-cream-muted">
              Mesure maison de yourent.ma : d&apos;où viennent les visiteurs, ce qu&apos;ils regardent et ce qui les pousse à vous
              contacter.
            </p>
            <p className="mt-2 text-sm text-cream">
              <span className="font-semibold">{period.rangeText.charAt(0).toUpperCase() + period.rangeText.slice(1)}</span>
              {segmentLabel && <span className="text-gold"> · {segmentLabel}</span>}
              {view?.comparison && <span className="text-cream-muted"> · comparé à {period.previous.phrase}</span>}
            </p>
          </div>
          {/* Une seule rangée de filtres, qui s'applique à tous les onglets. */}
          <div className="flex w-full flex-wrap items-center gap-2 border-t border-white/8 pt-4">
            <nav aria-label="Période" className="flex flex-wrap gap-2">
              {PRESET_PERIODS.map((key) => (
                <QueryPill key={key} changes={{ p: key === '7' ? null : key, du: null, au: null }} active={key === periodKey}>
                  {PERIOD_LABELS[key]}
                </QueryPill>
              ))}
              <CustomRangePicker
                key={`${period.first}-${period.last}`}
                active={periodKey === 'custom'}
                label={period.label}
                from={period.first}
                to={period.last}
                min={oldestDay(now)}
                max={dayKey(now)}
              />
            </nav>
            <span className="mx-1 hidden h-6 w-px bg-white/10 sm:block" aria-hidden />
            <SegmentSelect value={segment} options={(Object.keys(SEGMENTS) as Segment[]).map((key) => ({ key, label: SEGMENTS[key] }))} />
            <PendingHint />
          </div>
        </div>

        {view ? (
          <PendingArea>
            <StatsTabs
              defaultTab="apercu"
              tabs={tabs}
              panels={{
                apercu: <TabOverview view={view} comparisonNote={comparisonNote} />,
                origines: <TabSources view={view} />,
                contacts: <TabContacts view={view} />,
                voitures: <TabVehicles view={view} />,
                pages: <TabPages view={view} />,
                visiteurs: <TabAudience view={view} />,
                visites: (
                  <Panel
                    title="Visites une par une"
                    description={`Du plus récent au plus ancien, 50 par page. Cliquer sur une visite pour voir son parcours. Données conservées ${VISIT_RETENTION_DAYS} jours.`}
                  >
                    {visits ? (
                      <RecentVisits data={visits} filter={filter} hrefFor={visitsHref} now={now} />
                    ) : (
                      <p className="text-sm text-red-300">La liste des visites n&apos;a pas pu être lue pour le moment.</p>
                    )}
                  </Panel>
                ),
              }}
            />
          </PendingArea>
        ) : (
          <div className="rounded-[24px] border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
            Impossible de lire les statistiques pour le moment. Réessayez dans quelques instants.
          </div>
        )}

        <p className="flex items-start gap-2 text-xs text-cream-faint">
          <MousePointerClick className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Sans cookie : une visite correspond à un onglet (elle se termine après 30 minutes d&apos;inactivité). Votre propre appareil
          peut être exclu en ouvrant une fois le site avec ?yourent_notrack=1 (et ?yourent_notrack=0 pour revenir).
        </p>
      </div>
    </StatsNavProvider>
  );
}
