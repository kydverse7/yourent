'use client';

import { useMemo, useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';
import type { HeatMap, SeriesPoint } from '@/lib/tracking/stats';

/* Graphiques du back-office uniquement (Recharts n'est jamais chargé sur le site public). */

const GOLD = '#C9A84C';
const PREVIOUS = '#8C8273';
const AXIS = '#A89880';
const GRID = 'rgba(255,255,255,0.06)';
const nf = new Intl.NumberFormat('fr-FR');
const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const WEEKDAYS_LONG = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

function EmptyChart({ message = 'Aucune donnée sur cette période.' }: { message?: string }) {
  return (
    <div className="flex h-full min-h-40 items-center justify-center rounded-2xl border border-white/8 bg-white/3 text-sm text-cream-muted">
      {message}
    </div>
  );
}

function MetricTabs<K extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={value === item.key}
          onClick={() => onChange(item.key)}
          className={cn(
            'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60',
            value === item.key
              ? 'border-gold/40 bg-gold/15 text-gold'
              : 'border-white/10 bg-white/5 text-cream-muted hover:border-gold/20 hover:text-cream',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── Évolution ───────────────────────── */

const SERIES_METRICS = [
  { key: 'visits', label: 'Visites', unit: ['visite', 'visites'] },
  { key: 'contacts', label: 'Visites avec contact', unit: ['visite avec contact', 'visites avec contact'] },
  { key: 'whatsapp', label: 'Clics WhatsApp', unit: ['clic WhatsApp', 'clics WhatsApp'] },
  { key: 'calls', label: 'Appels', unit: ['appel', 'appels'] },
  { key: 'submissions', label: 'Demandes', unit: ['demande', 'demandes'] },
  { key: 'ads', label: 'Google Ads', unit: ['visite Google Ads', 'visites Google Ads'] },
  { key: 'pageviews', label: 'Pages vues', unit: ['page vue', 'pages vues'] },
] as const;
type SeriesMetric = (typeof SERIES_METRICS)[number]['key'];

interface ChartPoint {
  label: string;
  value: number;
  previous: number | null;
  previousLabel: string | null;
}

function SeriesTooltip({
  active,
  payload,
  unit,
  previousName,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  unit: readonly [string, string];
  previousName: string;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const word = (value: number) => (value > 1 ? unit[1] : unit[0]);
  return (
    <div className="rounded-xl border border-gold/25 bg-noir-card px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-cream">{point.label}</p>
      <p className="mt-1 flex items-center gap-2 text-cream">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: GOLD }} aria-hidden />
        {nf.format(point.value)} {word(point.value)}
      </p>
      {point.previous !== null && (
        <p className="mt-0.5 flex items-center gap-2 text-cream-muted">
          <span className="h-0.5 w-3 rounded-full" style={{ background: PREVIOUS }} aria-hidden />
          {nf.format(point.previous)} {previousName}
          {point.previousLabel ? ` (${point.previousLabel})` : ''}
        </p>
      )}
    </div>
  );
}

/**
 * Évolution jour par jour (ou heure par heure sur une journée), une mesure à la fois,
 * avec la période précédente en trait fin pour comparer.
 */
export function SeriesChart({
  data,
  previous,
  previousLabel,
  granularity,
  firstBucket = 0,
}: {
  data: SeriesPoint[];
  previous: SeriesPoint[] | null;
  previousLabel: string;
  granularity: 'hour' | 'day';
  /** Première tranche mesurée (la collecte a pu commencer en cours de période). */
  firstBucket?: number;
}) {
  const [metric, setMetric] = useState<SeriesMetric>('visits');
  const current = SERIES_METRICS.find((item) => item.key === metric) ?? SERIES_METRICS[0];

  const points = useMemo<ChartPoint[]>(
    () =>
      data.map((point, index) => {
        const before = previous?.[index];
        return {
          label: point.label,
          value: point[metric],
          previous: before ? before[metric] : null,
          previousLabel: granularity === 'day' && before ? before.label : null,
        };
      }),
    [data, previous, metric, granularity],
  );

  const total = points.reduce((sum, point) => sum + point.value, 0);
  const previousTotal = previous ? points.reduce((sum, point) => sum + (point.previous ?? 0), 0) : null;
  const best = points.reduce<ChartPoint | null>((top, point) => (point.value > (top?.value ?? 0) ? point : top), null);
  const hasData = points.some((point) => point.value > 0 || (point.previous ?? 0) > 0);
  /* Moyenne sur les seules tranches mesurées : les jours d'avant le début de la collecte ne comptent pas. */
  const measured = Math.max(0, points.length - firstBucket);
  const average = measured ? total / measured : 0;

  return (
    <div className="space-y-4">
      <MetricTabs items={SERIES_METRICS} value={metric} onChange={setMetric} label="Mesure affichée" />

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div>
            <dt className="text-xs text-cream-faint">Total</dt>
            <dd className="text-lg font-bold text-cream">{nf.format(total)}</dd>
          </div>
          <div>
            <dt className="text-xs text-cream-faint">Moyenne par {granularity === 'hour' ? 'heure' : 'jour'}</dt>
            <dd className="text-lg font-bold text-cream">{average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</dd>
          </div>
          {best && best.value > 0 && (
            <div>
              <dt className="text-xs text-cream-faint">Meilleur {granularity === 'hour' ? 'créneau' : 'jour'}</dt>
              <dd className="text-lg font-bold text-cream">
                {best.label} <span className="text-sm font-medium text-cream-muted">({nf.format(best.value)})</span>
              </dd>
            </div>
          )}
          {previousTotal !== null && (
            <div>
              <dt className="text-xs text-cream-faint">Période précédente</dt>
              <dd className="text-lg font-bold text-cream-muted">{nf.format(previousTotal)}</dd>
            </div>
          )}
        </dl>
        {/* Légende : couleur + forme + texte. */}
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-cream-muted">
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: GOLD }} aria-hidden /> Période choisie
          </li>
          {previous && (
            <li className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full" style={{ background: PREVIOUS }} aria-hidden /> {previousLabel}
            </li>
          )}
        </ul>
      </div>

      <div className="h-72">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 800, height: 288 }}>
            <ComposedChart
              data={points}
              margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
              barCategoryGap={granularity === 'hour' || points.length > 40 ? 2 : '18%'}
            >
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis
                dataKey="label"
                stroke={AXIS}
                tick={{ fill: AXIS, fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: GRID }}
                interval="preserveStartEnd"
                minTickGap={16}
              />
              <YAxis stroke={AXIS} tick={{ fill: AXIS, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
              <Tooltip
                cursor={{ fill: 'rgba(201,168,76,0.08)' }}
                content={<SeriesTooltip unit={current.unit} previousName="période précédente" />}
              />
              <Bar dataKey="value" name={current.label} fill={GOLD} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
              {previous && (
                <Line
                  dataKey="previous"
                  name={previousLabel}
                  type="monotone"
                  stroke={PREVIOUS}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: PREVIOUS, stroke: '#111111', strokeWidth: 2 }}
                  isAnimationActive={false}
                  connectNulls
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Jour × heure ───────────────────────── */

const HEAT_METRICS = [
  { key: 'visits', label: 'Visites' },
  { key: 'contacts', label: 'Visites avec contact' },
] as const;
type HeatMetric = (typeof HEAT_METRICS)[number]['key'];

/** Cinq classes d'intensité (une seule teinte, du plus discret au plus vif). */
const HEAT_LEVELS = ['rgba(255,255,255,0.035)', 'rgba(201,168,76,0.18)', 'rgba(201,168,76,0.36)', 'rgba(201,168,76,0.6)', 'rgba(201,168,76,0.88)'];

function heatLevel(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((value / max) * 4)));
}

const avgFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

/**
 * Quand viennent les visiteurs : carte jour × heure (heure du Maroc), puis jours et heures.
 * Les cases montrent une moyenne par jour de la semaine : une période peut compter 5 lundis pour 4 mercredis.
 */
export function HeatMapChart({ heat }: { heat: HeatMap }) {
  const [metric, setMetric] = useState<HeatMetric>('visits');
  const [hover, setHover] = useState<{ day: number; hour: number } | null>(null);
  const totals = heat[metric];
  const averages = metric === 'visits' ? heat.avgVisits : heat.avgContacts;
  const max = heat.max[metric];
  const unit = metric === 'visits' ? ['visite', 'visites'] : ['contact', 'contacts'];
  const word = (value: number) => (value >= 2 ? unit[1] : unit[0]);
  const covered = (day: number) => (heat.days[day] ?? 0) > 0;

  const byDay = heat.byDay.map((row) => (metric === 'visits' ? row.avgVisits : row.avgContacts));
  const byHour = heat.byHour.map((row) => row[metric]);
  const dayMax = Math.max(...byDay, 1);
  const hourMax = Math.max(...byHour, 1);

  if (max === 0 && metric === 'visits') return <EmptyChart />;

  const describe = (day: number, hour: number) => {
    const name = WEEKDAYS_LONG[day].toLowerCase();
    if (!covered(day)) return `${WEEKDAYS_LONG[day]} : aucun ${name} dans la période mesurée`;
    const total = totals[day][hour];
    const count = heat.days[day];
    const slot = `${WEEKDAYS_LONG[day]} ${hour} h – ${hour + 1} h`;
    if (count === 1) return `${slot} : ${nf.format(total)} ${word(total)}`;
    const average = averages[day][hour];
    return `${slot} : ${avgFormat.format(average)} ${word(average)} en moyenne (${nf.format(total)} sur ${count} ${name}s)`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MetricTabs items={HEAT_METRICS} value={metric} onChange={setMetric} label="Mesure de la carte" />
        <div className="flex items-center gap-2 text-xs text-cream-faint" aria-hidden>
          Moins
          {HEAT_LEVELS.map((color) => (
            <span key={color} className="h-3 w-3 rounded-[3px]" style={{ background: color }} />
          ))}
          Plus
          <span className="ml-2 h-3 w-3 rounded-[3px] border border-dashed border-white/20" /> non mesuré
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[620px]" onMouseLeave={() => setHover(null)}>
          <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-[2px]">
            <span />
            {Array.from({ length: 24 }, (_, hour) => (
              <span key={hour} className="text-center text-[10px] tabular-nums text-cream-faint">
                {hour % 3 === 0 ? `${hour}h` : ''}
              </span>
            ))}
            {averages.map((line, day) => (
              <div key={WEEKDAYS_SHORT[day]} className="contents">
                <span className={cn('pr-2 text-right text-xs leading-6', covered(day) ? 'text-cream-muted' : 'text-cream-faint line-through')}>
                  {WEEKDAYS_SHORT[day]}
                </span>
                {line.map((value, hour) => (
                  <span
                    key={hour}
                    title={describe(day, hour)}
                    onMouseEnter={() => setHover({ day, hour })}
                    className={cn(
                      'h-6 rounded-[4px] transition-shadow',
                      !covered(day) && 'border border-dashed border-white/10',
                      hover?.day === day && hover.hour === hour && 'shadow-[0_0_0_2px_#111111,0_0_0_3px_rgba(245,240,232,0.7)]',
                    )}
                    style={{ background: covered(day) ? HEAT_LEVELS[heatLevel(value, max)] : 'transparent' }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="min-h-5 text-sm text-cream-muted" aria-live="polite">
        {hover ? describe(hover.day, hover.hour) : 'Survolez une case pour lire le chiffre exact. Heure du Maroc.'}
      </p>

      <div className="grid gap-6 lg:grid-cols-[2fr_5fr]">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-faint">Par jour, en moyenne</p>
          <ul className="space-y-2">
            {byDay.map((value, day) => (
              <li
                key={WEEKDAYS_SHORT[day]}
                className="grid grid-cols-[36px_1fr_44px] items-center gap-2 text-xs"
                title={covered(day) ? `${heat.days[day]} ${WEEKDAYS_LONG[day].toLowerCase()}(s) mesuré(s)` : 'Jour absent de la période mesurée'}
              >
                <span className="text-cream-muted">{WEEKDAYS_SHORT[day]}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <span className="block h-full rounded-full bg-gold" style={{ width: `${(value / dayMax) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums text-cream">{covered(day) ? avgFormat.format(value) : '—'}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-faint">Par heure, sur toute la période</p>
          <div className="flex h-28 items-end gap-[3px]">
            {byHour.map((value, hour) => (
              <div key={hour} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${hour} h : ${nf.format(value)} ${word(value)}`}>
                <span
                  className="block rounded-t-[3px] bg-gold"
                  style={{ height: `${value > 0 ? Math.max(4, (value / hourMax) * 100) : 0}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-[3px] text-[10px] tabular-nums text-cream-faint">
            {byHour.map((_, hour) => (
              <span key={hour} className="min-w-0 flex-1 text-center">
                {hour % 3 === 0 ? hour : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
