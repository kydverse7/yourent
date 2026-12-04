import { formatDuration, pageLabel } from '@/lib/tracking/stats';
import { BarList, PageName, Panel, StatsTable, fmtNumber, fmtPercent } from './StatsUi';
import type { StatsView } from './types';

export function TabPages({ view }: { view: StatsView }) {
  const { stats } = view;

  return (
    <>
      <Panel title="Pages les plus vues" description="Vues, durée moyenne (onglet visible), défilement moyen et part des sorties.">
        <StatsTable
          rows={stats.pages}
          rowKey={(row) => row.path}
          columns={[
            { header: 'Page', cell: (row) => <PageName path={row.path} label={row.label} /> },
            { header: 'Vues', cell: (row) => fmtNumber(row.views), align: 'right' },
            { header: 'Durée moy.', cell: (row) => formatDuration(row.avgDuration), align: 'right' },
            { header: 'Défilement', title: 'Jusqu\'où les visiteurs descendent dans la page, en moyenne', cell: (row) => (row.avgScroll === null ? '—' : `${row.avgScroll} %`), align: 'right' },
            { header: 'Sorties', title: 'Part des vues après lesquelles le visiteur quitte le site', cell: (row) => fmtPercent(row.exitRate), align: 'right' },
          ]}
        />
      </Panel>

      <div className="grid gap-6 2xl:grid-cols-2">
        <Panel title="Pages d'entrée" description="Première page vue de la visite, et ce que la visite a donné.">
          <StatsTable
            rows={stats.entries}
            rowKey={(row) => row.key}
            columns={[
              { header: 'Page', cell: (row) => <PageName path={row.path} label={row.label} /> },
              { header: 'Visites', cell: (row) => fmtNumber(row.visits), align: 'right' },
              { header: 'Rebond', title: 'Visites reparties sans voir une 2e page', cell: (row) => fmtPercent(row.bounceRate), align: 'right' },
              { header: 'Contact', title: 'Visites avec WhatsApp, appel ou demande', cell: (row) => fmtPercent(row.contactRate), align: 'right' },
              { header: 'Demandes', cell: (row) => fmtNumber(row.submissions), align: 'right' },
            ]}
          />
        </Panel>
        <Panel title="Pages de sortie" description="Dernière page vue avant de quitter le site. Taux de sortie = sorties / vues de la page.">
          <StatsTable
            rows={stats.exits}
            rowKey={(row) => row.path}
            columns={[
              { header: 'Page', cell: (row) => <PageName path={row.path} label={row.label} /> },
              { header: 'Sorties', cell: (row) => fmtNumber(row.exits), align: 'right' },
              { header: 'Taux', cell: (row) => fmtPercent(row.exitRate), align: 'right' },
              { header: 'Durée moy.', cell: (row) => formatDuration(row.avgDuration), align: 'right' },
              { header: 'Défilement', cell: (row) => (row.avgScroll === null ? '—' : `${row.avgScroll} %`), align: 'right' },
            ]}
          />
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Durée des visites" description="Temps passé sur le site, onglet visible ; à droite, la part de visites qui prennent contact.">
          <BarList
            items={stats.durations.map((row) => ({
              key: row.key,
              label: row.label,
              value: row.visits,
              display: `${fmtPercent(row.share)} · contact ${fmtPercent(row.contactRate)}`,
            }))}
          />
        </Panel>
        <Panel title="Pages vues par visite" description="Profondeur de la visite ; à droite, la part de visites qui prennent contact.">
          <BarList
            items={stats.depth.map((row) => ({
              key: row.key,
              label: row.label,
              value: row.visits,
              display: `${fmtPercent(row.share)} · contact ${fmtPercent(row.contactRate)}`,
            }))}
          />
        </Panel>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="Où ils cliquent" description="Les 20 clics les plus fréquents : quoi, vers quoi, sur quelle page.">
          <StatsTable
            rows={stats.clicks}
            rowKey={(row, index) => `${row.kind}-${row.target}-${row.page}-${index}`}
            columns={[
              { header: 'Clic', cell: (row) => <span className="whitespace-nowrap">{row.kindLabel}</span> },
              { header: 'Cible', cell: (row) => <span className="break-all">{row.target || '—'}</span> },
              { header: 'Page', cell: (row) => <PageName path={row.page} label={row.page ? pageLabel(row.page) : '—'} /> },
              { header: 'Clics', cell: (row) => fmtNumber(row.count), align: 'right' },
            ]}
          />
        </Panel>
        <Panel title="Toutes les actions" description="Nombre d'actions et de visites concernées.">
          <StatsTable
            rows={stats.actions}
            rowKey={(row) => row.kind}
            columns={[
              { header: 'Action', cell: (row) => row.label },
              { header: 'Nombre', cell: (row) => fmtNumber(row.count), align: 'right' },
              { header: 'Visites', cell: (row) => fmtNumber(row.visits), align: 'right' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
