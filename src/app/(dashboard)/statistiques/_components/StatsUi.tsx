import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Delta } from '@/lib/tracking/insights';

/* Éléments d'affichage de la page Statistiques (rendus côté serveur). */

const nf = new Intl.NumberFormat('fr-FR');

export function fmtNumber(value: number): string {
  return nf.format(value);
}

export function fmtPercent(value: number): string {
  return `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
}

export function fmtMad(value: number): string {
  return `${nf.format(Math.round(value))} MAD`;
}

/* ───────────────────────── Évolution ───────────────────────── */

export type DeltaMode = 'pct' | 'pts';

/**
 * Évolution par rapport à la période précédente : flèche, signe et couleur (jamais la couleur seule).
 * `invert` : une baisse est une bonne nouvelle (taux de rebond).
 */
export function DeltaBadge({
  delta,
  mode = 'pct',
  invert,
  current,
  versus,
  className,
}: {
  delta: Delta | undefined;
  mode?: DeltaMode;
  invert?: boolean;
  current?: number;
  versus?: string;
  className?: string;
}) {
  if (!delta) return null;
  const value = mode === 'pts' ? delta.diff : delta.pct;
  const title = versus ? `${fmtNumber(delta.previous)} ${versus}` : undefined;

  if (value === null) {
    /* Rien sur la période précédente. */
    if (!current) return <Muted>—</Muted>;
    return (
      <span title={title} className={cn('inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-semibold text-sky-300', className)}>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        contre 0 avant
      </span>
    );
  }
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) {
    return (
      <span title={title} className={cn('inline-flex items-center gap-1 text-xs font-semibold text-cream-muted', className)}>
        <Minus className="h-3 w-3" aria-hidden /> stable
      </span>
    );
  }
  const up = rounded > 0;
  const good = invert ? !up : up;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const text = `${up ? '+' : '−'}${Math.abs(rounded).toLocaleString('fr-FR')}${mode === 'pts' ? ' pt' : ' %'}`;
  return (
    <span
      title={title}
      className={cn('inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-semibold', good ? 'text-emerald-300' : 'text-rose-300', className)}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {text}
    </span>
  );
}

/** Courbe miniature (évolution d'une mesure sur la période), sans axe. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2 || values.every((value) => value === 0)) return null;
  const max = Math.max(...values, 1);
  const step = 100 / (values.length - 1);
  const points = values.map((value, index) => `${(index * step).toFixed(2)},${(30 - (value / max) * 28).toFixed(2)}`);
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className={cn('h-8 w-full overflow-visible', className)}>
      <polygon points={`0,32 ${points.join(' ')} 100,32`} fill="rgba(201,168,76,0.12)" />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="#C9A84C"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ───────────────────────── Chiffres clés ───────────────────────── */

export function KpiTile({
  label,
  value,
  hint,
  icon,
  delta,
  deltaMode,
  invert,
  current,
  versus,
  spark,
  accent,
  size = 'lg',
}: {
  label: string;
  value: string;
  hint?: ReactNode;
  icon: ReactNode;
  delta?: Delta;
  deltaMode?: DeltaMode;
  invert?: boolean;
  current?: number;
  versus?: string;
  spark?: number[];
  accent?: boolean;
  size?: 'lg' | 'sm';
}) {
  return (
    <div className={cn('kpi-card flex min-w-0 flex-col', accent && 'border-gold/25', size === 'sm' && 'p-4')}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <span className={cn('kpi-label', size === 'sm' && 'text-[0.66rem] tracking-[0.12em]')}>{label}</span>
        <span className={cn('shrink-0 rounded-2xl border border-gold/15 bg-gold/10 text-gold', size === 'sm' ? 'p-1.5' : 'p-2')}>{icon}</span>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={cn('font-extrabold text-cream', size === 'lg' ? 'text-[clamp(1.7rem,2.4vw,2.4rem)]' : 'text-2xl')}>{value}</span>
        <DeltaBadge delta={delta} mode={deltaMode} invert={invert} current={current} versus={versus} />
      </div>
      {hint && <p className="mt-1 text-xs text-cream-faint">{hint}</p>}
      {spark && size === 'lg' && <Sparkline values={spark} className="mt-auto pt-3" />}
    </div>
  );
}

/* ───────────────────────── Blocs ───────────────────────── */

export function Panel({
  title,
  description,
  children,
  actions,
  className,
  id,
  icon,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  id?: string;
  icon?: ReactNode;
}) {
  return (
    <section id={id} className={cn('lux-panel min-w-0 p-5 md:p-6', className)}>
      <div className="relative mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-semibold text-cream">
            {icon && <span className="text-gold">{icon}</span>}
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-cream-muted">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  className?: string;
  /** Explication au survol de l'en-tête. */
  title?: string;
}

export function StatsTable<T>({
  rows,
  columns,
  rowKey,
  empty = 'Aucune donnée sur cette période.',
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T, index: number) => string;
  empty?: string;
}) {
  if (!rows.length) return <EmptyNote>{empty}</EmptyNote>;
  return (
    <div className="lux-table-shell">
      <table className="w-full text-sm">
        <thead className="border-b border-white/6 bg-white/[0.03]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                title={column.title}
                className={cn(
                  'whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-faint',
                  column.align === 'right' ? 'text-right' : 'text-left',
                  column.title && 'cursor-help',
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)} className="transition-colors hover:bg-white/[0.03]">
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    'px-4 py-3 align-middle text-cream',
                    column.align === 'right' ? 'whitespace-nowrap text-right tabular-nums' : 'text-left',
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface BarItem {
  key: string;
  label: ReactNode;
  value: number;
  /** Texte affiché à droite (par défaut : la valeur). */
  display?: ReactNode;
  /** Ligne d'explication sous le libellé. */
  sub?: ReactNode;
}

/**
 * Barres horizontales légères (une seule couleur), chaque valeur écrite en clair :
 * aucune info n'est réservée au survol.
 */
export function BarList({ items, max, empty, compact }: { items: BarItem[]; max?: number; empty?: string; compact?: boolean }) {
  if (!items.length || items.every((item) => item.value === 0)) return <EmptyNote>{empty ?? 'Aucune donnée sur cette période.'}</EmptyNote>;
  const top = max ?? Math.max(...items.map((item) => item.value), 1);
  return (
    <ul className={cn(compact ? 'space-y-2.5' : 'space-y-3.5')}>
      {items.map((item) => (
        <li key={item.key} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-cream">{item.label}</span>
            <span className="shrink-0 tabular-nums text-cream-muted">{item.display ?? fmtNumber(item.value)}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-linear-to-r from-gold-dark to-gold"
              style={{ width: `${item.value > 0 ? Math.max(2, (item.value / top) * 100) : 0}%` }}
            />
          </div>
          {item.sub && <p className="mt-1 text-xs text-cream-faint">{item.sub}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Petit chiffre dans un encadré (détail d'un bloc). */
export function Figure({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: 'gold' | 'green' | 'red' | 'amber' }) {
  const tones = {
    gold: 'text-gold',
    green: 'text-emerald-300',
    red: 'text-rose-300',
    amber: 'text-amber-300',
  } as const;
  return (
    <div className="min-w-0 rounded-2xl border border-white/8 bg-white/[0.025] p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cream-faint">{label}</p>
      <p className={cn('mt-1 text-xl font-bold text-cream', tone && tones[tone])}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-cream-faint">{hint}</p>}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-white/8 bg-white/3 p-4 text-sm text-cream-muted">{children}</p>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <span className="text-cream-faint">{children}</span>;
}

/** Petite étiquette d'action (WhatsApp, appel, formulaire, demande). */
export function ActionBadge({ tone, children }: { tone: 'green' | 'gold' | 'blue' | 'neutral' | 'red' | 'amber'; children: ReactNode }) {
  const tones = {
    green: 'border-green-400/25 bg-green-400/10 text-green-300',
    gold: 'border-gold/30 bg-gold/15 text-gold',
    blue: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
    neutral: 'border-white/10 bg-white/5 text-cream-muted',
    red: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
    amber: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  } as const;
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold', tones[tone])}>
      {children}
    </span>
  );
}

/** Nom de page tronqué, adresse complète au survol. */
export function PageName({ path, label }: { path: string; label: string }) {
  return (
    <span className="block max-w-[14rem] truncate sm:max-w-[20rem]" title={path}>
      {label}
    </span>
  );
}
