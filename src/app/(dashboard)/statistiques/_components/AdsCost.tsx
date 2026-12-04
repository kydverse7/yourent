'use client';

import { useState, useSyncExternalStore } from 'react';
import { Calculator } from 'lucide-react';

/*
 * Coût estimé des visites Google Ads : budget quotidien × jours écoulés.
 * Le budget saisi est gardé dans ce navigateur uniquement (aucune donnée envoyée).
 */

const STORAGE_KEY = 'yourent-stats-ads-daily-budget';
const nf = new Intl.NumberFormat('fr-FR');

function readSaved(): number | null {
  try {
    const value = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function subscribeStorage(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function costText(spend: number, count: number): string {
  if (!count) return '—';
  return `${nf.format(Math.round(spend / count))} MAD`;
}

export function AdsCost({
  spanDays,
  visits,
  contacts,
  submissions,
  defaultDaily,
}: {
  spanDays: number;
  visits: number;
  contacts: number;
  submissions: number;
  defaultDaily: number;
}) {
  /* Budget mémorisé dans ce navigateur (absent au rendu serveur), remplacé par la saisie en cours. */
  const saved = useSyncExternalStore(subscribeStorage, readSaved, () => null);
  const [typed, setTyped] = useState<number | null>(null);
  const daily = typed ?? saved ?? defaultDaily;

  const update = (value: number) => {
    setTyped(value);
    try {
      if (value > 0) window.localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      /* Stockage indisponible : la valeur reste pour cette visite de la page. */
    }
  };

  const spend = Math.max(0, daily) * spanDays;

  return (
    <div className="rounded-2xl border border-gold/15 bg-gold/[0.04] p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="space-y-1">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream-faint">
            <Calculator className="h-3.5 w-3.5" aria-hidden /> Budget Google Ads par jour
          </span>
          <span className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              step={10}
              inputMode="numeric"
              value={Number.isFinite(daily) ? daily : ''}
              onChange={(event) => update(Number(event.target.value))}
              className="w-28 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-cream"
            />
            <span className="text-sm text-cream-muted">MAD</span>
          </span>
        </label>
        <p className="text-sm text-cream-muted">
          Dépense estimée : <span className="font-semibold text-cream">{nf.format(Math.round(spend))} MAD</span> sur{' '}
          {spanDays.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} jour{spanDays >= 2 ? 's' : ''}
        </p>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        {[
          ['Par visite', costText(spend, visits)],
          ['Par visite avec contact', costText(spend, contacts)],
          ['Par demande envoyée', costText(spend, submissions)],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-cream-faint">{label}</dt>
            <dd className="text-lg font-bold text-cream">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-cream-faint">
        Estimation : Google peut dépenser un peu plus ou un peu moins que le budget selon les jours. Pour un chiffre exact,
        reportez ici la dépense moyenne par jour affichée dans Google Ads.
      </p>
    </div>
  );
}
