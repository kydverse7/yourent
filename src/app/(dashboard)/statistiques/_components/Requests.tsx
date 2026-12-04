import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock3, Inbox, XCircle } from 'lucide-react';
import { STATS_TIMEZONE, type Segment } from '@/lib/tracking/stats';
import { delta } from '@/lib/tracking/insights';
import type { RequestTone, SiteRequests } from '@/lib/tracking/requests';
import { ActionBadge, DeltaBadge, EmptyNote, Figure, Panel, StatsTable, fmtMad, fmtNumber, fmtPercent } from './StatsUi';

/* Demandes de réservation envoyées depuis le site : les vraies, telles qu'enregistrées dans les réservations. */

const shortDate = new Intl.DateTimeFormat('fr-FR', { timeZone: STATS_TIMEZONE, day: 'numeric', month: 'short' });
const dateTime = new Intl.DateTimeFormat('fr-FR', { timeZone: STATS_TIMEZONE, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const TONE_BADGE: Record<RequestTone, 'amber' | 'green' | 'red'> = { pending: 'amber', won: 'green', lost: 'red' };
const TONE_ICON = { pending: Clock3, won: CheckCircle2, lost: XCircle } as const;

function SegmentNote({ segment }: { segment: Segment }) {
  if (segment === 'all') return null;
  return <p className="text-xs text-cream-faint">Les réservations ne gardent pas l&apos;origine du visiteur : ces chiffres couvrent tout le trafic.</p>;
}

/** « 5 jours », « 1 jour », « moins d'un jour ». */
function daysText(value: number | null): string {
  if (value === null) return '—';
  if (value < 1) return "moins d'un jour";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded.toLocaleString('fr-FR')} jour${rounded >= 2 ? 's' : ''}`;
}

function Unavailable() {
  return <EmptyNote>Les réservations n&apos;ont pas pu être lues pour le moment.</EmptyNote>;
}

/** Résumé pour la vue d'ensemble. */
export function RequestsSummary({ requests, segment, versus }: { requests: SiteRequests | null; segment: Segment; versus: string }) {
  return (
    <Panel
      title="Demandes reçues par le site"
      icon={<Inbox className="h-4 w-4" aria-hidden />}
      description="Réservations envoyées depuis yourent.ma pendant la période, et leur suite."
      actions={
        <Link href="/reservations" className="inline-flex items-center gap-1 text-sm font-medium text-gold hover:text-gold-light">
          Réservations <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      }
    >
      {!requests ? (
        <Unavailable />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-4xl font-extrabold text-cream">{fmtNumber(requests.total)}</span>
            <span className="text-sm text-cream-muted">demande{requests.total > 1 ? 's' : ''}</span>
            {requests.previousTotal !== null && (
              <DeltaBadge delta={delta(requests.total, requests.previousTotal)} current={requests.total} versus={versus} />
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['pending', 'won', 'lost'] as const).map((tone) => {
              const Icon = TONE_ICON[tone];
              const count = tone === 'pending' ? requests.pending : tone === 'won' ? requests.won : requests.lost;
              const label = tone === 'pending' ? 'En attente' : tone === 'won' ? 'Gagnées' : 'Perdues';
              return (
                <div key={tone} className="rounded-2xl border border-white/8 bg-white/[0.025] p-3">
                  <p className="flex items-center gap-1.5 text-xs text-cream-faint">
                    <Icon
                      className={tone === 'pending' ? 'h-3.5 w-3.5 text-amber-300' : tone === 'won' ? 'h-3.5 w-3.5 text-emerald-300' : 'h-3.5 w-3.5 text-rose-300'}
                      aria-hidden
                    />
                    {label}
                  </p>
                  <p className="mt-1 text-xl font-bold text-cream">{fmtNumber(count)}</p>
                </div>
              );
            })}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-cream-faint">Montant des demandes gagnées</dt>
              <dd className="font-semibold text-cream">{fmtMad(requests.amount.won)}</dd>
            </div>
            <div>
              <dt className="text-xs text-cream-faint">Encore en attente</dt>
              <dd className="font-semibold text-cream">{fmtMad(requests.amount.pending)}</dd>
            </div>
            <div>
              <dt className="text-xs text-cream-faint">Durée demandée en moyenne</dt>
              <dd className="font-semibold text-cream">{daysText(requests.avgDays)}</dd>
            </div>
            <div>
              <dt className="text-xs text-cream-faint">Délai moyen avant le départ</dt>
              <dd className="font-semibold text-cream">{daysText(requests.avgLeadDays)}</dd>
            </div>
          </dl>
          <SegmentNote segment={segment} />
        </div>
      )}
    </Panel>
  );
}

/** Détail pour l'onglet Contacts et demandes. */
export function RequestsDetail({ requests, segment }: { requests: SiteRequests | null; segment: Segment }) {
  return (
    <Panel
      title="Demandes enregistrées dans les réservations"
      icon={<Inbox className="h-4 w-4" aria-hidden />}
      description="Montants estimés au moment de la demande (tarif du site, options comprises)."
      actions={
        <Link href="/reservations" className="inline-flex items-center gap-1 text-sm font-medium text-gold hover:text-gold-light">
          Ouvrir les réservations <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      }
    >
      {!requests ? (
        <Unavailable />
      ) : requests.total === 0 ? (
        <EmptyNote>Aucune demande envoyée depuis le site sur cette période.</EmptyNote>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Figure label="Reçues" value={fmtNumber(requests.total)} hint={fmtMad(requests.amount.total)} tone="gold" />
            <Figure label="En attente" value={fmtNumber(requests.pending)} hint={fmtMad(requests.amount.pending)} tone="amber" />
            <Figure label="Gagnées" value={fmtNumber(requests.won)} hint={fmtMad(requests.amount.won)} tone="green" />
            <Figure
              label="Taux de réussite"
              value={requests.won + requests.lost ? fmtPercent(requests.winRate) : '—'}
              hint="parmi les demandes traitées"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {requests.byStatus
              .filter((row) => row.count > 0)
              .map((row) => (
                <ActionBadge key={row.key} tone={TONE_BADGE[row.tone]}>
                  {row.label} : {fmtNumber(row.count)}
                </ActionBadge>
              ))}
          </div>

          <div className="grid gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-faint">Dernières demandes</p>
              <StatsTable
                rows={requests.latest}
                rowKey={(row) => row.id}
                columns={[
                  { header: 'Reçue', cell: (row) => <span className="whitespace-nowrap tabular-nums">{dateTime.format(new Date(row.createdAt))}</span> },
                  { header: 'Voiture', cell: (row) => row.vehicle },
                  {
                    header: 'Location',
                    cell: (row) => (
                      <span className="whitespace-nowrap text-cream-muted">
                        {shortDate.format(new Date(row.debutAt))} → {shortDate.format(new Date(row.finAt))} · {row.days} j
                      </span>
                    ),
                  },
                  { header: 'Montant', cell: (row) => fmtMad(row.amount), align: 'right' },
                  { header: 'Statut', cell: (row) => <ActionBadge tone={TONE_BADGE[row.tone]}>{row.statusLabel}</ActionBadge> },
                  {
                    header: '',
                    cell: (row) => (
                      <Link href={`/reservations/${row.id}`} className="text-gold hover:text-gold-light" aria-label={`Ouvrir la demande du ${dateTime.format(new Date(row.createdAt))}`}>
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    ),
                    align: 'right',
                  },
                ]}
              />
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-faint">Modèles demandés</p>
              <StatsTable
                rows={requests.models}
                rowKey={(row) => row.slug}
                columns={[
                  { header: 'Modèle', cell: (row) => row.label },
                  { header: 'Demandes', cell: (row) => fmtNumber(row.count), align: 'right' },
                  { header: 'Gagnées', cell: (row) => fmtNumber(row.won), align: 'right' },
                ]}
              />
            </div>
          </div>
          <SegmentNote segment={segment} />
        </div>
      )}
    </Panel>
  );
}
