'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarRange, Filter, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/*
 * Navigation de la page Statistiques :
 * - les filtres (période, segment, liste des visites) rechargent les données côté serveur, en gardant
 *   l'affichage précédent estompé pendant le chargement ;
 * - les onglets changent sans rechargement (tout est déjà calculé) et restent dans l'adresse (?t=...).
 */

const BASE_PATH = '/statistiques';

interface NavState {
  pending: boolean;
  /** Charge une adresse de la page ; `during` s'exécute dans la même transition (affichage optimiste). */
  go: (href: string, during?: () => void) => void;
}

const NavContext = createContext<NavState>({ pending: false, go: () => {} });

export function StatsNavProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const go = useCallback(
    (href: string, during?: () => void) =>
      startTransition(() => {
        during?.();
        router.push(href, { scroll: false });
      }),
    [router],
  );
  return <NavContext.Provider value={{ pending, go }}>{children}</NavContext.Provider>;
}

/** Contenu estompé pendant le rechargement (pas de squelette qui fait sauter la page). */
export function PendingArea({ children }: { children: ReactNode }) {
  const { pending } = useContext(NavContext);
  return (
    <div aria-busy={pending} className={cn('transition-opacity duration-200', pending && 'pointer-events-none opacity-55')}>
      {children}
    </div>
  );
}

export function PendingHint() {
  const { pending } = useContext(NavContext);
  if (!pending) return null;
  return (
    <span role="status" className="inline-flex items-center gap-1.5 text-xs text-cream-muted">
      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Mise à jour…
    </span>
  );
}

/** Adresse de la page avec des paramètres modifiés (null : retiré). La pagination des visites repart de 1. */
function mergeQuery(current: string, changes: Record<string, string | null>): string {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  if (!('vp' in changes)) next.delete('vp');
  const qs = next.toString();
  return `${BASE_PATH}${qs ? `?${qs}` : ''}`;
}

const pillClass = (active: boolean) =>
  cn(
    'inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60',
    active
      ? 'border-gold/40 bg-gold-gradient text-noir-root shadow-gold'
      : 'border-white/10 bg-white/5 text-cream-muted hover:border-gold/20 hover:text-cream',
  );

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** Lien interne à la page (filtre ou pagination) : chargement en transition, ouverture en onglet possible. */
export function NavLink({
  href,
  active = false,
  children,
  className,
  plain,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
  className?: string;
  /** Sans forme de pastille. */
  plain?: boolean;
}) {
  const { go } = useContext(NavContext);
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        go(href);
      }}
      className={plain ? className : cn(pillClass(active), className)}
    >
      {children}
    </a>
  );
}

/** Pastille qui modifie quelques paramètres de l'adresse actuelle (en gardant l'onglet ouvert). */
export function QueryPill({ changes, active, children }: { changes: Record<string, string | null>; active: boolean; children: ReactNode }) {
  const params = useSearchParams();
  return (
    <NavLink href={mergeQuery(params.toString(), changes)} active={active}>
      {children}
    </NavLink>
  );
}

/** Segment de trafic appliqué à toute la page. */
export function SegmentSelect({ options, value: current }: { options: { key: string; label: string }[]; value: string }) {
  const params = useSearchParams();
  const { go } = useContext(NavContext);
  /* Le choix reste affiché pendant le chargement, puis suit la valeur rendue par le serveur. */
  const [value, setShown] = useOptimistic(current);
  return (
    <label
      className={cn(
        'relative inline-flex min-h-10 items-center gap-2 rounded-full border pl-3.5 pr-2 text-sm transition-colors focus-within:ring-2 focus-within:ring-gold/60',
        value === 'all' ? 'border-white/10 bg-white/5 text-cream-muted' : 'border-gold/40 bg-gold/15 text-gold',
      )}
    >
      <Filter className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="sr-only">Segment de trafic</span>
      <select
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          go(mergeQuery(params.toString(), { s: next === 'all' ? null : next }), () => setShown(next));
        }}
        className="min-h-10 cursor-pointer appearance-none bg-transparent pr-5 font-medium outline-none [&>option]:bg-noir-card [&>option]:text-cream"
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
      <span aria-hidden className="pointer-events-none absolute right-3 text-[10px]">▼</span>
    </label>
  );
}

/** Choix de dates (dans la durée de conservation des visites). */
export function CustomRangePicker({
  active,
  label,
  from,
  to,
  min,
  max,
}: {
  active: boolean;
  label: string;
  from: string;
  to: string;
  min: string;
  max: string;
}) {
  const params = useSearchParams();
  const { go } = useContext(NavContext);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(from);
  const [end, setEnd] = useState(to);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const valid = !!start && !!end && start >= min && end <= max;

  return (
    <div ref={boxRef} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className={pillClass(active)}>
        <CalendarRange className="h-4 w-4" aria-hidden />
        {active ? label : 'Dates…'}
      </button>
      {open && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!valid) return;
            const [du, au] = start <= end ? [start, end] : [end, start];
            setOpen(false);
            go(mergeQuery(params.toString(), { p: 'custom', du, au }));
          }}
          className="absolute right-0 z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] space-y-3 rounded-2xl border border-gold/20 bg-noir-card p-4 shadow-2xl"
        >
          <p className="text-xs text-cream-muted">Les visites sont conservées 90 jours.</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-cream-faint">
              Du
              <input
                type="date"
                value={start}
                min={min}
                max={max}
                onChange={(event) => setStart(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-sm text-cream [color-scheme:dark]"
              />
            </label>
            <label className="space-y-1 text-xs text-cream-faint">
              Au
              <input
                type="date"
                value={end}
                min={min}
                max={max}
                onChange={(event) => setEnd(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-sm text-cream [color-scheme:dark]"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={!valid}
            className="w-full rounded-full bg-gold-gradient px-4 py-2 text-sm font-semibold text-noir-root disabled:opacity-40"
          >
            Afficher
          </button>
        </form>
      )}
    </div>
  );
}

/* ───────────────────────── Onglets ───────────────────────── */

interface TabState {
  active: string;
  select: (key: string) => void;
}

const TabContext = createContext<TabState>({ active: '', select: () => {} });

export interface TabDef {
  key: string;
  label: string;
  /** Pastille (nombre, point « en direct »...). */
  badge?: string;
}

export function StatsTabs({ tabs, panels, defaultTab }: { tabs: TabDef[]; panels: Record<string, ReactNode>; defaultTab: string }) {
  const params = useSearchParams();
  const fromUrl = params.get('t');
  const active = fromUrl && tabs.some((tab) => tab.key === fromUrl) ? fromUrl : defaultTab;
  const barRef = useRef<HTMLDivElement>(null);

  const select = useCallback(
    (key: string) => {
      const next = new URLSearchParams(window.location.search);
      if (key === defaultTab) next.delete('t');
      else next.set('t', key);
      const qs = next.toString();
      /* Sans rechargement : Next synchronise useSearchParams avec l'historique du navigateur. */
      window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
      /*
       * Si l'on était descendu dans l'onglet précédent, on remonte jusqu'aux onglets,
       * juste sous l'en-tête du tableau de bord (qui reste collé en haut de l'écran).
       */
      const bar = barRef.current;
      if (bar) {
        const header = document.querySelector('header');
        const offset = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
        if (bar.getBoundingClientRect().top < offset) {
          bar.style.scrollMarginTop = `${offset + 8}px`;
          bar.scrollIntoView({ block: 'start' });
        }
      }
    },
    [defaultTab],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.key === active);
    const nextIndex =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? tabs.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    const key = tabs[nextIndex].key;
    select(key);
    document.getElementById(`stats-tab-${key}`)?.focus();
  };

  return (
    <TabContext.Provider value={{ active, select }}>
      <div ref={barRef}>
        <div
          role="tablist"
          aria-label="Rubriques des statistiques"
          onKeyDown={onKeyDown}
          className="flex gap-1 overflow-x-auto rounded-full border border-white/8 bg-white/[0.03] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab) => {
            const selected = tab.key === active;
            return (
              <button
                key={tab.key}
                id={`stats-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`stats-panel-${tab.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(tab.key)}
                className={cn(
                  'inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60',
                  selected ? 'bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(201,168,76,0.35)]' : 'text-cream-muted hover:bg-white/5 hover:text-cream',
                )}
              >
                {tab.label}
                {tab.badge && (
                  <span className="rounded-full bg-white/8 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-cream-muted">{tab.badge}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div role="tabpanel" id={`stats-panel-${active}`} aria-labelledby={`stats-tab-${active}`} className="mt-4 space-y-6">
        {panels[active]}
      </div>
    </TabContext.Provider>
  );
}

/** Lien vers un autre onglet (« Voir le détail »). */
export function TabLink({ tab, children, className }: { tab: string; children: ReactNode; className?: string }) {
  const { select } = useContext(TabContext);
  return (
    <button
      type="button"
      onClick={() => select(tab)}
      className={cn('inline-flex items-center gap-1 text-sm font-medium text-gold hover:text-gold-light', className)}
    >
      {children}
    </button>
  );
}
