import { Hourglass, MessageCircle } from 'lucide-react';
import { formatDuration } from '@/lib/tracking/stats';
import { RequestsDetail } from './Requests';
import { BarList, EmptyNote, Figure, Muted, PageName, Panel, StatsTable, fmtNumber, fmtPercent } from './StatsUi';
import type { StatsView } from './types';

export function TabContacts({ view }: { view: StatsView }) {
  const { stats, requests, segment } = view;
  const t = stats.totals;
  const abandoned = Math.max(0, t.formsStarted - t.submissions);
  const delay = stats.contactDelay;

  return (
    <>
      <Panel title="Parcours de réservation" description="Visites ayant atteint chaque étape, et visites perdues depuis l'étape précédente.">
        <div className="grid gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <BarList
            items={stats.funnel.map((step) => ({
              key: step.key,
              label: step.label,
              value: step.count,
              display: `${fmtNumber(step.count)} · ${fmtPercent(step.ofVisits)}`,
              sub: step.key === 'visits' || step.lost === 0 ? undefined : `${fmtNumber(step.lost)} perdue(s) à cette étape (${fmtPercent(step.lostRate)})`,
            }))}
          />
          <StatsTable
            rows={stats.funnel}
            rowKey={(row) => row.key}
            columns={[
              { header: 'Étape', cell: (row) => row.label },
              { header: 'Visites', cell: (row) => fmtNumber(row.count), align: 'right' },
              { header: 'Des visites', cell: (row) => fmtPercent(row.ofVisits), align: 'right' },
              {
                header: 'Perte',
                cell: (row) => (row.key === 'visits' ? <Muted>—</Muted> : `−${fmtNumber(row.lost)} (${fmtPercent(row.lostRate)})`),
                align: 'right',
              },
            ]}
          />
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Comment ils vous contactent" icon={<MessageCircle className="h-4 w-4" aria-hidden />} description="Clics comptés, et nombre de visites concernées.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Figure label="WhatsApp" value={fmtNumber(t.whatsappClicks)} hint={`${fmtNumber(t.whatsappVisits)} visite(s)`} tone="green" />
            <Figure label="Appels" value={fmtNumber(t.callClicks)} hint={`${fmtNumber(t.callVisits)} visite(s)`} />
            <Figure label="E-mails" value={fmtNumber(t.mailClicks)} hint="clics sur l'adresse" />
            <Figure label="Formulaires commencés" value={fmtNumber(t.formsStarted)} hint="premier champ rempli" />
            <Figure label="Demandes envoyées" value={fmtNumber(t.submissions)} hint="page de confirmation vue" tone="gold" />
            <Figure
              label="Abandons"
              value={fmtNumber(abandoned)}
              hint={t.formsStarted ? `${fmtPercent(Math.round((abandoned / t.formsStarted) * 1000) / 10)} des formulaires` : 'formulaires non envoyés'}
              tone={abandoned > 0 ? 'amber' : undefined}
            />
          </div>
        </Panel>

        <Panel
          title="Délai avant le premier contact"
          icon={<Hourglass className="h-4 w-4" aria-hidden />}
          description="Entre l'arrivée sur le site et le premier WhatsApp, appel ou envoi du formulaire."
        >
          {delay.count === 0 ? (
            <EmptyNote>Aucun contact daté sur cette période.</EmptyNote>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-4xl font-extrabold text-cream">{formatDuration(delay.median)}</span>
                <span className="text-sm text-cream-muted">
                  en médiane, sur {fmtNumber(delay.count)} visite{delay.count > 1 ? 's' : ''} avec contact
                </span>
              </div>
              <BarList
                compact
                items={delay.buckets.map((bucket) => ({
                  key: bucket.key,
                  label: bucket.label,
                  value: bucket.count,
                  display: `${fmtNumber(bucket.count)} · ${fmtPercent(bucket.share)}`,
                }))}
              />
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Pages d'où partent les contacts" description="Page affichée au moment du clic WhatsApp, de l'appel ou de l'e-mail.">
        <StatsTable
          rows={stats.contactPages}
          rowKey={(row) => row.path}
          empty="Aucun clic WhatsApp, appel ou e-mail sur cette période."
          columns={[
            { header: 'Page', cell: (row) => <PageName path={row.path} label={row.label} /> },
            { header: 'Visites', title: 'Visites ayant cliqué depuis cette page', cell: (row) => fmtNumber(row.visits), align: 'right' },
            { header: 'WhatsApp', cell: (row) => fmtNumber(row.whatsapp), align: 'right' },
            { header: 'Appels', cell: (row) => fmtNumber(row.calls), align: 'right' },
            { header: 'E-mails', cell: (row) => fmtNumber(row.mail), align: 'right' },
          ]}
        />
      </Panel>

      <RequestsDetail requests={requests} segment={segment} />
    </>
  );
}
