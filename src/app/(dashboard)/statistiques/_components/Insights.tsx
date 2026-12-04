import Link from 'next/link';
import { AlertTriangle, ArrowRight, Lightbulb, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Insight, InsightTone } from '@/lib/tracking/insights';
import { TabLink } from './StatsNav';
import { EmptyNote } from './StatsUi';

const TONES: Record<InsightTone, { icon: typeof Lightbulb; label: string; className: string }> = {
  warn: { icon: AlertTriangle, label: 'À surveiller', className: 'border-amber-400/25 bg-amber-400/10 text-amber-300' },
  good: { icon: TrendingUp, label: 'Bonne nouvelle', className: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' },
  info: { icon: Lightbulb, label: 'À savoir', className: 'border-gold/25 bg-gold/10 text-gold' },
};

/** Constats automatiques de la période, du plus urgent au plus anecdotique. */
export function InsightList({ insights }: { insights: Insight[] }) {
  if (!insights.length) {
    return <EmptyNote>Pas encore assez de visites sur cette période pour en tirer des conclusions fiables.</EmptyNote>;
  }
  return (
    <ul className="space-y-3">
      {insights.map((insight) => {
        const tone = TONES[insight.tone];
        const Icon = tone.icon;
        return (
          <li key={insight.key} className="flex gap-3 rounded-2xl border border-white/8 bg-white/[0.025] p-3.5">
            <span className={cn('mt-0.5 h-fit shrink-0 rounded-xl border p-1.5', tone.className)} title={tone.label}>
              <Icon className="h-4 w-4" aria-hidden />
              <span className="sr-only">{tone.label} : </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-cream">{insight.title}</p>
              {insight.detail && <p className="mt-0.5 text-sm text-cream-muted">{insight.detail}</p>}
              {(insight.tab || insight.href) && (
                <div className="mt-1.5">
                  {insight.tab && (
                    <TabLink tab={insight.tab} className="text-xs">
                      Voir le détail <ArrowRight className="h-3 w-3" aria-hidden />
                    </TabLink>
                  )}
                  {insight.href && (
                    <Link href={insight.href} className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:text-gold-light">
                      Ouvrir les réservations <ArrowRight className="h-3 w-3" aria-hidden />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
