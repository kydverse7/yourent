'use client';

import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LiveSnapshot } from '@/lib/tracking/stats';

/* Bandeau « En ce moment » : visiteurs actifs dans les 5 dernières minutes, rafraîchi toutes les 30 secondes. */

const REFRESH_MS = 30_000;
const nf = new Intl.NumberFormat('fr-FR');

export function LiveNow({ initial }: { initial: LiveSnapshot | null }) {
  const [data, setData] = useState(initial);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stopped = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch('/api/admin/stats/live', { cache: 'no-store' });
        if (!response.ok) throw new Error(String(response.status));
        const json = (await response.json()) as { data: LiveSnapshot };
        if (!stopped) {
          setData(json.data);
          setFailed(false);
        }
      } catch {
        if (!stopped) setFailed(true);
      }
    };
    /* De retour sur l'onglet, la photo du rendu serveur peut dater : on la rafraîchit tout de suite. */
    if (!initial || Date.now() - new Date(initial.at).getTime() > REFRESH_MS) void load();
    const timer = window.setInterval(load, REFRESH_MS);
    const onVisible = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [initial]);

  const count = data?.count ?? data?.visitors.length ?? 0;
  const shown = data?.visitors.length ?? 0;

  return (
    <section aria-label="Visiteurs en ce moment" className="lux-panel-muted flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="relative mt-1 flex h-3 w-3 shrink-0">
          {count > 0 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
          <span className={cn('relative inline-flex h-3 w-3 rounded-full', count > 0 ? 'bg-emerald-400' : 'bg-white/20')} />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-cream">
            {count === 0 ? 'Personne sur le site en ce moment' : `${nf.format(count)} visiteur${count > 1 ? 's' : ''} en ce moment`}
          </p>
          {count > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {data!.visitors.slice(0, 8).map((visitor) => (
                <li
                  key={visitor.id}
                  className={cn(
                    'max-w-full truncate rounded-full border px-2.5 py-1 text-xs',
                    visitor.contact ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-white/10 bg-white/5 text-cream-muted',
                  )}
                  title={`${visitor.page} · ${visitor.source} · ${visitor.device} · ${visitor.place}`}
                >
                  <span className="text-cream">{visitor.page}</span> · {visitor.source} · {visitor.device} · {visitor.place}
                  {visitor.contact ? ' · a pris contact' : ''}
                </li>
              ))}
              {count > Math.min(8, shown) && <li className="px-1 py-1 text-xs text-cream-faint">et {count - Math.min(8, shown)} autre(s)</li>}
            </ul>
          ) : (
            <p className="mt-0.5 text-xs text-cream-faint">Actifs dans les 5 dernières minutes, tout trafic confondu.</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-4 text-sm">
        {data && (
          <p className="text-cream-muted">
            Aujourd&apos;hui : <span className="font-semibold text-cream">{nf.format(data.today.visits)}</span> visite
            {data.today.visits > 1 ? 's' : ''} · <span className="font-semibold text-cream">{nf.format(data.today.contacts)}</span> avec contact
          </p>
        )}
        <span className="inline-flex items-center gap-1 text-xs text-cream-faint" title="Mise à jour automatique toutes les 30 secondes">
          <Radio className="h-3.5 w-3.5" aria-hidden />
          {failed ? 'hors ligne' : data ? data.clock : '—'}
        </span>
      </div>
    </section>
  );
}
