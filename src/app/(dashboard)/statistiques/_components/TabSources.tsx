import { Info, Megaphone } from 'lucide-react';
import { othersThanAds } from '@/lib/tracking/insights';
import { formatDuration } from '@/lib/tracking/stats';
import { AdsCost } from './AdsCost';
import { BarList, DeltaBadge, Figure, Panel, StatsTable, fmtNumber, fmtPercent } from './StatsUi';
import type { StatsView } from './types';

/** Budget quotidien Google Ads validé par le gérant (modifiable dans le calculateur, mémorisé dans le navigateur). */
const DEFAULT_ADS_DAILY_BUDGET = 200;

export function TabSources({ view }: { view: StatsView }) {
  const { stats, comparison: c, segment, coverage } = view;
  const versus = c ? `(${c.label})` : undefined;
  const ads = stats.sources.find((row) => row.src === 'google_ads');
  /* Les annonces se comparent aux autres visites (une moyenne qui les inclut les avantagerait). */
  const others = othersThanAds(stats);
  /* Le budget couvre toutes les annonces : le coût n'a de sens que sur tout le trafic Google Ads. */
  const showCost = segment === 'all' || segment === 'ads';

  return (
    <>
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel title="D'où viennent les visiteurs" description="Visites par origine, calculée à l'arrivée sur le site.">
          <BarList
            items={[...stats.sources]
              .filter((row) => row.visits > 0)
              .sort((a, b) => b.visits - a.visits)
              .slice(0, 12)
              .map((row) => ({ key: row.key, label: row.label, value: row.visits, display: `${fmtNumber(row.visits)} · ${fmtPercent(row.share)}` }))}
          />
        </Panel>
        <Panel title="Ce que vaut chaque origine" description="Contact = visite avec un clic WhatsApp, un appel ou une demande envoyée.">
          <StatsTable
            rows={stats.sources}
            rowKey={(row) => row.key}
            columns={[
              { header: 'Origine', cell: (row) => <span className="whitespace-nowrap">{row.label}</span> },
              { header: 'Visites', cell: (row) => fmtNumber(row.visits), align: 'right' },
              ...(c
                ? [
                    {
                      header: 'Évolution',
                      title: `Visites comparées à la période précédente ${versus}`,
                      cell: (row: (typeof stats.sources)[number]) => <DeltaBadge delta={c.sources[row.key]} current={row.visits} versus={versus} />,
                      align: 'right' as const,
                    },
                  ]
                : []),
              { header: 'Rebond', title: "Visites d'une seule page", cell: (row) => fmtPercent(row.bounceRate), align: 'right' },
              { header: 'Durée moy.', cell: (row) => formatDuration(row.avgDuration), align: 'right' },
              { header: 'Pages', title: 'Pages vues par visite', cell: (row) => row.pagesPerVisit.toLocaleString('fr-FR'), align: 'right' },
              { header: 'Contact', title: 'Part des visites avec contact', cell: (row) => fmtPercent(row.contactRate), align: 'right' },
              { header: 'WhatsApp', cell: (row) => fmtNumber(row.whatsapp), align: 'right' },
              { header: 'Appels', cell: (row) => fmtNumber(row.calls), align: 'right' },
              { header: 'Demandes', cell: (row) => fmtNumber(row.submissions), align: 'right' },
            ]}
          />
        </Panel>
      </div>

      {ads && (segment === 'all' || segment === 'ads' || ads.visits > 0) && (
        <Panel
          title="Google Ads"
          icon={<Megaphone className="h-4 w-4" aria-hidden />}
          description="Visites arrivées par une annonce (identifiant de clic gclid, gbraid, wbraid ou gad_source dans l'adresse)."
        >
          <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="grid grid-cols-2 gap-3">
              <Figure label="Visites" value={fmtNumber(ads.visits)} hint={`${fmtPercent(ads.share)} du trafic`} tone="gold" />
              <Figure label="Avec contact" value={fmtNumber(ads.contacts)} hint={`${fmtNumber(ads.whatsapp)} WhatsApp · ${fmtNumber(ads.calls)} appel(s)`} />
              <Figure
                label="Taux de contact"
                value={fmtPercent(ads.contactRate)}
                hint={others ? `Autres visites : ${fmtPercent(others.rate)}` : undefined}
                tone={others && ads.visits >= 15 ? (ads.contactRate >= others.rate ? 'green' : 'amber') : undefined}
              />
              <Figure label="Demandes" value={fmtNumber(ads.submissions)} hint={`Rebond ${fmtPercent(ads.bounceRate)}`} />
            </div>
            {showCost ? (
              <AdsCost
                spanDays={coverage.spanDays}
                visits={ads.visits}
                contacts={ads.contacts}
                submissions={ads.submissions}
                defaultDaily={DEFAULT_ADS_DAILY_BUDGET}
              />
            ) : (
              <p className="text-sm text-cream-muted">Le coût estimé s&apos;affiche sur tout le trafic ou sur le segment Google Ads.</p>
            )}
          </div>
        </Panel>
      )}

      <Panel title="Campagnes" description="Paramètres utm_* des liens, ou identifiant de campagne Google Ads (gad_campaignid).">
        <StatsTable
          rows={stats.campaigns}
          rowKey={(row) => row.key}
          empty="Aucune visite avec un paramètre de campagne sur cette période."
          columns={[
            { header: 'Origine', cell: (row) => row.source },
            { header: 'Source', cell: (row) => row.utmSource },
            { header: 'Support', cell: (row) => row.medium },
            { header: 'Campagne', cell: (row) => <span className="break-all">{row.campaign}</span> },
            { header: 'Visites', cell: (row) => fmtNumber(row.visits), align: 'right' },
            { header: 'Contacts', cell: (row) => fmtNumber(row.contacts), align: 'right' },
            { header: 'Demandes', cell: (row) => fmtNumber(row.submissions), align: 'right' },
            { header: 'Taux', cell: (row) => fmtPercent(row.contactRate), align: 'right' },
          ]}
        />
      </Panel>

      <p className="flex items-start gap-2 text-xs text-cream-faint">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        Origine : un clic d&apos;annonce prime, puis les paramètres utm_*, puis le site d&apos;où vient le visiteur. Sans rien de tout
        cela (adresse tapée, favori, application qui ne transmet pas son nom), la visite compte en accès direct.
      </p>
    </>
  );
}
