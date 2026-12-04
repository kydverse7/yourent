import { CalendarClock, Globe2, Smartphone } from 'lucide-react';
import { WEEKDAYS, percent, type BreakdownRow } from '@/lib/tracking/stats';
import { HeatMapChart } from './StatsCharts';
import { BarList, Figure, Panel, StatsTable, fmtNumber, fmtPercent, type Column } from './StatsUi';
import type { StatsView } from './types';

const breakdownColumns = (first: string): Column<BreakdownRow>[] => [
  { header: first, cell: (row) => row.label },
  { header: 'Visites', cell: (row) => fmtNumber(row.visits), align: 'right' },
  { header: 'Part', cell: (row) => fmtPercent(row.share), align: 'right' },
  { header: 'Contact', title: 'Part des visites avec WhatsApp, appel ou demande', cell: (row) => fmtPercent(row.contactRate), align: 'right' },
  { header: 'Demandes', cell: (row) => fmtNumber(row.submissions), align: 'right' },
];

export function TabAudience({ view }: { view: StatsView }) {
  const { stats } = view;
  const { heat, totals } = stats;
  /* Jour le plus actif : en moyenne par jour, pour ne pas favoriser un jour présent 5 fois dans la période. */
  const bestDay = heat.byDay.reduce((best, row, day) => (row.avgVisits > heat.byDay[best].avgVisits ? day : best), 0);
  const average = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const several = (day: number) => (heat.days[day] ?? 0) > 1;
  const bestHour = heat.byHour.reduce((best, row, hour) => (row.visits > heat.byHour[best].visits ? hour : best), 0);

  const morocco = stats.countries.find((row) => row.key === 'MA')?.visits ?? 0;
  const unknown = stats.countries.find((row) => row.key === 'inconnu')?.visits ?? 0;
  /* Les pays sont limités aux 30 premiers : l'étranger se calcule par différence. */
  const abroad = Math.max(0, totals.visits - morocco - unknown);

  return (
    <>
      <Panel
        title="Quand viennent-ils ?"
        icon={<CalendarClock className="h-4 w-4" aria-hidden />}
        description="Jour et heure d'arrivée sur le site, heure du Maroc. Les jours sont comparés en moyenne : une période peut compter plus de lundis que de mercredis."
      >
        {heat.peak && (
          <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Figure
              label="Jour le plus actif"
              value={WEEKDAYS[bestDay]}
              hint={several(bestDay) ? `${average(heat.byDay[bestDay].avgVisits)} visites en moyenne` : `${fmtNumber(heat.byDay[bestDay].visits)} visites`}
            />
            <Figure label="Heure la plus active" value={`${bestHour} h – ${bestHour + 1} h`} hint={`${fmtNumber(heat.byHour[bestHour].visits)} visites`} />
            <Figure
              label="Créneau record"
              value={`${WEEKDAYS[heat.peak.day].slice(0, 3)}. ${heat.peak.hour} h`}
              hint={several(heat.peak.day) ? `${average(heat.peak.average)} visites en moyenne` : `${fmtNumber(heat.peak.visits)} visites`}
            />
            <Figure
              label="Meilleur moment pour les contacts"
              value={heat.contactPeak ? `${WEEKDAYS[heat.contactPeak.day].slice(0, 3)}. ${heat.contactPeak.hour} h` : '—'}
              hint={heat.contactPeak ? `${fmtNumber(heat.contactPeak.contacts)} visite(s) avec contact au total` : 'aucun contact'}
              tone="gold"
            />
          </div>
        )}
        <HeatMapChart heat={heat} />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Appareils" icon={<Smartphone className="h-4 w-4" aria-hidden />}>
          <div className="space-y-5">
            <BarList
              items={stats.devices.map((row) => ({ key: row.key, label: row.label, value: row.visits, display: `${fmtNumber(row.visits)} · ${fmtPercent(row.share)}` }))}
            />
            <StatsTable rows={stats.devices} rowKey={(row) => row.key} columns={breakdownColumns('Appareil')} />
          </div>
        </Panel>
        <Panel title="Langues" description="Langue du site à l'arrivée, puis langue réglée dans le navigateur.">
          <div className="space-y-5">
            <StatsTable rows={stats.langs} rowKey={(row) => row.key} columns={breakdownColumns('Langue du site')} />
            <StatsTable rows={stats.browserLangs} rowKey={(row) => row.key} columns={breakdownColumns('Langue du navigateur')} />
          </div>
        </Panel>
      </div>

      <Panel title="Pays et villes" icon={<Globe2 className="h-4 w-4" aria-hidden />} description="D'après l'adresse IP (localisation approximative fournie par l'hébergeur).">
        <div className="mb-5 grid grid-cols-3 gap-3">
          <Figure label="Au Maroc" value={fmtPercent(percent(morocco, totals.visits))} hint={`${fmtNumber(morocco)} visites`} />
          <Figure label="À l'étranger" value={fmtPercent(percent(abroad, totals.visits))} hint={`${fmtNumber(abroad)} visites`} tone="gold" />
          <Figure label="Inconnu" value={fmtPercent(percent(unknown, totals.visits))} hint={`${fmtNumber(unknown)} visites`} />
        </div>
        <div className="grid gap-6 2xl:grid-cols-2">
          <StatsTable rows={stats.countries} rowKey={(row) => row.key} columns={breakdownColumns('Pays')} />
          <StatsTable rows={stats.cities} rowKey={(row) => row.key} columns={breakdownColumns('Ville')} />
        </div>
      </Panel>
    </>
  );
}
