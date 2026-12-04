import { ExternalLink } from 'lucide-react';
import type { VehicleRow } from '@/lib/tracking/stats';
import { BarList, EmptyNote, Muted, Panel, StatsTable, fmtNumber, fmtPercent } from './StatsUi';
import type { StatsView } from './types';

type Row = VehicleRow & { requests: number; won: number };

/** Mesure du site et demandes du back-office réunies par modèle. */
function mergeRows(view: StatsView): Row[] {
  const rows = new Map<string, Row>(view.stats.vehicles.map((row) => [row.slug, { ...row, requests: 0, won: 0 }]));
  for (const model of view.requests?.models ?? []) {
    if (model.slug === 'inconnu') continue;
    const current =
      rows.get(model.slug) ??
      ({
        slug: model.slug,
        label: model.label,
        views: 0,
        visits: 0,
        clicks: 0,
        whatsapp: 0,
        calls: 0,
        forms: 0,
        submissions: 0,
        requestRate: 0,
        requests: 0,
        won: 0,
      } satisfies Row);
    current.requests += model.count;
    current.won += model.won;
    rows.set(model.slug, current);
  }
  return [...rows.values()].sort((a, b) => b.visits - a.visits || b.requests - a.requests || a.label.localeCompare(b.label));
}

export function TabVehicles({ view }: { view: StatsView }) {
  const rows = mergeRows(view);
  const viewed = rows.filter((row) => row.visits > 0);

  if (!rows.length) {
    return <EmptyNote>Aucune fiche véhicule vue et aucune demande sur cette période.</EmptyNote>;
  }

  return (
    <>
      <Panel title="Intérêt par modèle" description="Visites qui ont ouvert la fiche du modèle, et ce qu'elles ont fait ensuite.">
        <BarList
          items={viewed.slice(0, 12).map((row) => ({
            key: row.slug,
            label: row.label,
            value: row.visits,
            display: `${fmtNumber(row.visits)} visite(s)`,
            sub:
              row.whatsapp + row.calls + row.forms + row.submissions > 0
                ? `${fmtNumber(row.whatsapp + row.calls)} contact(s) depuis la fiche · ${fmtNumber(row.forms)} formulaire(s) · ${fmtNumber(row.submissions)} demande(s)`
                : 'Ni contact ni formulaire depuis la fiche',
          }))}
          empty="Aucune fiche véhicule vue sur cette période."
        />
      </Panel>

      <Panel
        title="Détail par modèle"
        description="Demandes envoyées : mesurées sur le site (segment appliqué). Reçues : réservations du back-office venues du site, tout trafic."
      >
        <StatsTable
          rows={rows}
          rowKey={(row) => row.slug}
          columns={[
            {
              header: 'Modèle',
              cell: (row) => (
                <a
                  href={`/catalogue/${row.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-gold"
                  title="Ouvrir la fiche publique"
                >
                  {row.label}
                  <ExternalLink className="h-3 w-3 text-cream-faint" aria-hidden />
                </a>
              ),
            },
            { header: 'Vues', title: 'Pages de la fiche affichées', cell: (row) => fmtNumber(row.views), align: 'right' },
            { header: 'Visites', title: 'Visites ayant ouvert la fiche', cell: (row) => fmtNumber(row.visits), align: 'right' },
            { header: 'Clics', title: 'Clics vers la fiche (cartes, boutons Réserver)', cell: (row) => fmtNumber(row.clicks), align: 'right' },
            { header: 'WhatsApp', title: 'Clics WhatsApp depuis la fiche', cell: (row) => fmtNumber(row.whatsapp), align: 'right' },
            { header: 'Appels', title: 'Appels depuis la fiche', cell: (row) => fmtNumber(row.calls), align: 'right' },
            { header: 'Formulaires', title: 'Formulaires de réservation commencés', cell: (row) => fmtNumber(row.forms), align: 'right' },
            { header: 'Envoyées', title: 'Demandes envoyées (page de confirmation vue)', cell: (row) => fmtNumber(row.submissions), align: 'right' },
            {
              header: 'Reçues',
              title: 'Réservations du back-office venues du site (gagnées entre parenthèses)',
              cell: (row) =>
                row.requests ? (
                  <span>
                    {fmtNumber(row.requests)} <span className="text-xs text-emerald-300">({fmtNumber(row.won)})</span>
                  </span>
                ) : (
                  <Muted>0</Muted>
                ),
              align: 'right',
            },
            {
              header: 'Taux',
              title: 'Demandes envoyées / visites de la fiche',
              cell: (row) => (row.visits ? fmtPercent(row.requestRate) : <Muted>—</Muted>),
              align: 'right',
            },
          ]}
        />
      </Panel>
    </>
  );
}
