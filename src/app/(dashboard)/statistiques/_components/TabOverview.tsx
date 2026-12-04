import {
  ArrowRight,
  CalendarDays,
  Clock,
  Eye,
  Lightbulb,
  LogOut,
  Megaphone,
  MessageCircle,
  PhoneCall,
  Send,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { formatDuration, percent, type SeriesPoint } from '@/lib/tracking/stats';
import { LiveNow } from './LiveNow';
import { InsightList } from './Insights';
import { RequestsSummary } from './Requests';
import { SeriesChart } from './StatsCharts';
import { TabLink } from './StatsNav';
import { BarList, DeltaBadge, EmptyNote, KpiTile, Panel, fmtNumber, fmtPercent } from './StatsUi';
import type { StatsView } from './types';

type NumericKey = Exclude<keyof SeriesPoint, 'bucket' | 'label'>;

export function TabOverview({ view, comparisonNote }: { view: StatsView; comparisonNote: string | null }) {
  const { stats, comparison: c, requests, period } = view;
  const t = stats.totals;
  const versus = c ? `(${c.label})` : undefined;
  const spark = (key: NumericKey) => stats.series.map((point) => point[key]);
  const oneIn = t.contactRate > 0 ? Math.round(100 / t.contactRate) : null;

  const detail = (tab: string) => (
    <TabLink tab={tab} className="text-xs">
      Détail <ArrowRight className="h-3 w-3" aria-hidden />
    </TabLink>
  );

  return (
    <>
      <LiveNow initial={view.live} />

      {t.visits === 0 && (
        <div className="rounded-[24px] border border-gold/20 bg-gold/5 p-4 text-sm text-cream-muted">
          Aucune visite enregistrée sur cette période{view.segment !== 'all' ? ' pour ce segment' : ''}. La collecte fonctionne sur
          le site en production (yourent.ma) ; les robots et navigateurs automatisés sont écartés.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile
          label="Visites"
          value={fmtNumber(t.visits)}
          delta={c?.totals.visits}
          current={t.visits}
          versus={versus}
          spark={spark('visits')}
          hint={`${t.pagesPerVisit.toLocaleString('fr-FR')} page(s) par visite`}
          icon={<Users size={18} />}
        />
        <KpiTile
          label="Visites avec contact"
          value={fmtNumber(t.contactVisits)}
          delta={c?.totals.contactVisits}
          current={t.contactVisits}
          versus={versus}
          spark={spark('contacts')}
          hint="WhatsApp, appel ou demande envoyée"
          icon={<Sparkles size={18} />}
          accent
        />
        <KpiTile
          label="Taux de contact"
          value={fmtPercent(t.contactRate)}
          delta={c?.totals.contactRate}
          deltaMode="pts"
          current={t.contactRate}
          hint={oneIn ? `Environ 1 visite sur ${fmtNumber(oneIn)} aboutit à un contact` : 'Aucun contact sur la période'}
          icon={<Target size={18} />}
        />
        <KpiTile
          label="Demandes envoyées"
          value={fmtNumber(t.submissions)}
          delta={c?.totals.submissions}
          current={t.submissions}
          versus={versus}
          spark={spark('submissions')}
          hint={`${fmtNumber(t.formsStarted)} formulaire(s) commencé(s)`}
          icon={<Send size={18} />}
          accent
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        <KpiTile
          size="sm"
          label="Clics WhatsApp"
          value={fmtNumber(t.whatsappClicks)}
          delta={c?.totals.whatsappClicks}
          current={t.whatsappClicks}
          versus={versus}
          hint={`${fmtNumber(t.whatsappVisits)} visite(s)`}
          icon={<MessageCircle size={15} />}
        />
        <KpiTile
          size="sm"
          label="Appels"
          value={fmtNumber(t.callClicks)}
          delta={c?.totals.callClicks}
          current={t.callClicks}
          versus={versus}
          hint={`${fmtNumber(t.callVisits)} visite(s)`}
          icon={<PhoneCall size={15} />}
        />
        <KpiTile
          size="sm"
          label="Google Ads"
          value={fmtNumber(t.adsVisits)}
          delta={c?.totals.adsVisits}
          current={t.adsVisits}
          versus={versus}
          hint={`${fmtPercent(percent(t.adsVisits, t.visits))} des visites`}
          icon={<Megaphone size={15} />}
        />
        <KpiTile
          size="sm"
          label="Pages vues"
          value={fmtNumber(t.pageviews)}
          delta={c?.totals.pageviews}
          current={t.pageviews}
          versus={versus}
          icon={<Eye size={15} />}
        />
        <KpiTile
          size="sm"
          label="Durée moyenne"
          value={formatDuration(t.avgDuration)}
          delta={c?.totals.avgDuration}
          current={t.avgDuration}
          hint="Onglet visible"
          icon={<Clock size={15} />}
        />
        <KpiTile
          size="sm"
          label="Rebond"
          value={fmtPercent(t.bounceRate)}
          delta={c?.totals.bounceRate}
          deltaMode="pts"
          invert
          current={t.bounceRate}
          hint="Repartis après 1 page"
          icon={<LogOut size={15} />}
        />
      </div>

      {comparisonNote && (
        <p className="flex items-start gap-2 text-xs text-cream-faint">
          <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {comparisonNote}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="À retenir" icon={<Lightbulb className="h-4 w-4" aria-hidden />} description="Constats calculés automatiquement sur la période.">
          <InsightList insights={view.insights} />
        </Panel>
        <RequestsSummary requests={requests} segment={view.segment} versus={versus ?? ''} />
      </div>

      <Panel
        title={period.granularity === 'hour' ? 'Heure par heure' : 'Jour par jour'}
        description="Une mesure à la fois ; le trait gris montre la période précédente, tranche par tranche."
      >
        <SeriesChart
          data={stats.series}
          previous={c?.series ?? null}
          previousLabel={c ? `Période précédente (${c.label})` : ''}
          granularity={period.granularity}
          firstBucket={view.coverage.firstBucket}
        />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Parcours de réservation" actions={detail('contacts')}>
          <BarList
            compact
            items={stats.funnel.map((step) => ({
              key: step.key,
              label: step.label,
              value: step.count,
              display: `${fmtNumber(step.count)} · ${fmtPercent(step.ofVisits)}`,
            }))}
          />
        </Panel>
        <Panel title="Origines principales" actions={detail('origines')}>
          <BarList
            compact
            items={stats.sources
              .filter((row) => row.visits > 0)
              .sort((a, b) => b.visits - a.visits)
              .slice(0, 5)
              .map((row) => ({
                key: row.key,
                label: row.label,
                value: row.visits,
                display: (
                  <span className="inline-flex items-center gap-2">
                    {fmtNumber(row.visits)}
                    {c && <DeltaBadge delta={c.sources[row.key]} current={row.visits} versus={versus} />}
                  </span>
                ),
                sub: `${fmtPercent(row.contactRate)} de contact`,
              }))}
          />
        </Panel>
        <Panel title="Voitures les plus regardées" actions={detail('voitures')}>
          {stats.vehicles.length ? (
            <BarList
              compact
              items={[...stats.vehicles]
                .sort((a, b) => b.visits - a.visits)
                .slice(0, 5)
                .map((row) => ({
                  key: row.slug,
                  label: row.label,
                  value: row.visits,
                  display: `${fmtNumber(row.visits)} visite(s)`,
                  sub:
                    row.whatsapp + row.calls + row.submissions > 0
                      ? `${fmtNumber(row.whatsapp + row.calls)} contact(s) · ${fmtNumber(row.submissions)} demande(s)`
                      : 'Aucun contact depuis la fiche',
                }))}
            />
          ) : (
            <EmptyNote>Aucune fiche véhicule vue sur cette période.</EmptyNote>
          )}
        </Panel>
      </div>
    </>
  );
}
