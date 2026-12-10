'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { get, patch, post } from '@/lib/api';
import { useReducedMotion, useSocketEvent } from '@/lib/hooks';
import { getSocket } from '@/lib/socket';
import { cn, formatPrice, STATUS_LABEL } from '@/lib/ui';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/slices/uiSlice';
import type { Order, OrderItem, OrderStatus } from '@/types';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];

interface BoardCount {
  label: string;
  value: number;
  tone?: 'saffron' | 'mint' | 'ash' | 'chili';
}

const COUNT_TONE: Record<NonNullable<BoardCount['tone']>, string> = {
  saffron: 'text-saffron',
  mint: 'text-mint',
  ash: 'text-ash',
  chili: 'text-chili',
};

const ALLERGEN = /\b(allerg\w*|peanuts?|nuts?|gluten|dairy|milk|shellfish|shrimp|soy|sesame|wheat|eggs?)\b/i;

function allergyBadges(order: Order): string[] {
  const flags = new Set<string>();
  for (const item of order.items) {
    const extra = item as OrderItem & { allergyInfo?: string[]; allergies?: string[] };
    for (const value of [...(extra.allergyInfo ?? []), ...(extra.allergies ?? [])]) {
      if (value.trim()) flags.add(value.trim().toUpperCase());
    }
    const found = item.specialInstructions?.match(ALLERGEN);
    if (found) flags.add(found[0].toUpperCase());
  }
  return [...flags].slice(0, 4);
}

export function shortTicket(id: string): string {
  return id.slice(-6).toUpperCase();
}

export function TicketTimer({
  createdAt,
  reduced,
  done = false,
}: {
  createdAt: string;
  reduced: boolean;
  done?: boolean;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const created = new Date(createdAt);
  const valid = !Number.isNaN(created.getTime());
  const minutes = valid ? Math.max(0, Math.floor((now - created.getTime()) / 60_000)) : 0;
  const late = minutes >= 30;
  const warn = minutes >= 15 && !late;
  const tone = done ? 'mint' : late ? 'chili' : warn ? 'saffron' : 'mint';
  const color = tone === 'chili' ? '#FF4D2E' : tone === 'saffron' ? '#FFB627' : '#3DDC84';
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(minutes / 30, 1));

  return (
    <div
      role="timer"
      aria-label={valid ? `${minutes} minutes since the ticket was placed` : 'Ticket time unavailable'}
      className="relative h-[72px] w-[72px] shrink-0"
    >
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="36" cy="36" r={radius} fill="none" stroke="#3A3028" strokeWidth="6" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={reduced ? undefined : 'transition-all duration-700 ease-out'}
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 grid place-items-center font-display text-lg font-bold tabular-nums',
          tone === 'chili' ? 'text-chili' : tone === 'saffron' ? 'text-saffron' : 'text-mint',
        )}
      >
        {valid ? `${minutes}m` : '--'}
      </span>
    </div>
  );
}

export function useOrderFeed(path: string, event: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const socket = useMemo(() => getSocket(), []);

  const reload = useCallback(async () => {
    try {
      const data = await get<Order[]>(path);
      setOrders(Array.isArray(data) ? data : []);
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load tickets.');
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useSocketEvent<unknown>(event, () => void reload(), socket);
  useSocketEvent<unknown>('order:status:updated', () => void reload(), socket);

  return { orders, setOrders, loading, error, reload };
}

interface TicketAction {
  id: string;
  label: string;
  path: string;
  next: Partial<Order>;
  body?: unknown;
  method?: 'patch' | 'post';
}

export function useTicketAction(
  orders: Order[],
  setOrders: Dispatch<SetStateAction<Order[]>>,
  reload: () => Promise<void>,
) {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const run = useCallback(
    async ({ id, label, path, next, body, method = 'post' }: TicketAction) => {
      const previous = orders.find((order) => order.id === id);
      setOrders((current) =>
        current.map((order) => (order.id === id ? { ...order, ...next } : order)),
      );
      setPending((current) => ({ ...current, [id]: true }));

      try {
        if (method === 'patch') await patch(path, body ?? {});
        else await post(path, body ?? {});
        dispatch(
          pushToast({
            tone: 'success',
            title: label,
            detail: `Ticket ${shortTicket(id)} updated.`,
          }),
        );
        await reload();
      } catch (reason) {
        if (previous) setOrders((current) => current.map((order) => (order.id === id ? previous : order)));
        dispatch(
          pushToast({
            tone: 'error',
            title: `Could not ${label.toLowerCase()}`,
            detail: reason instanceof Error ? reason.message : 'Try again in a moment.',
          }),
        );
      } finally {
        setPending((current) => {
          const remaining = { ...current };
          delete remaining[id];
          return remaining;
        });
      }
    },
    [orders, setOrders, reload, dispatch],
  );

  return { pending, run };
}

export function BoardHeader({
  eyebrow,
  title,
  description,
  counts,
  reduced,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  counts: BoardCount[];
  reduced: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line pb-8">
      <p className="flex items-center gap-2 text-xs text-ash">
        <span className={cn('h-1.5 w-1.5 rounded-full bg-mint', !reduced && 'animate-pulseDot')} aria-hidden />
        {eyebrow}
      </p>
      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-ash">{description}</p>
        </div>
        <dl className="grid grid-cols-3 gap-x-6 gap-y-2 text-xs lg:border-l lg:border-line lg:pl-6">
          {counts.map((count) => (
            <div key={count.label}>
              <dt className="text-ash">{count.label}</dt>
              <dd
                className={cn(
                  'mt-1 font-display text-2xl tabular-nums',
                  count.tone ? COUNT_TONE[count.tone] : 'text-bone',
                )}
              >
                {count.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {children && <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">{children}</div>}
    </header>
  );
}

export function OrderTicket({
  order,
  reduced,
  accent = 'saffron',
  showTimer = false,
  children,
}: {
  order: Order;
  reduced: boolean;
  accent?: 'saffron' | 'mint' | 'chili';
  showTimer?: boolean;
  children?: ReactNode;
}) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const created = new Date(order.createdAt);
  const minutes = Number.isNaN(created.getTime())
    ? 0
    : Math.max(0, Math.floor((Date.now() - created.getTime()) / 60000));
  const clock = Number.isNaN(created.getTime())
    ? '--:--'
    : created.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const notes = order.items.filter((item) => Boolean(item.specialInstructions?.trim()));
  const allergies = allergyBadges(order);
  const urgent = minutes >= 15 && order.status !== 'SERVED' && order.status !== 'CANCELLED';

  return (
    <article
      className={cn(
        'relative border border-line bg-panel/80 py-5 pl-4 pr-4 shadow-ticket sm:pl-6 sm:pr-6',
        accent === 'mint' && 'border-l-4 border-l-mint',
        accent === 'chili' && 'border-l-4 border-l-chili',
        accent === 'saffron' && 'border-l-4 border-l-saffron',
        urgent && 'ring-1 ring-chili/40',
        !reduced && 'animate-rise',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-ash">Ticket {shortTicket(order.id)}</p>
          <h2 className="mt-1 font-display text-5xl leading-none sm:text-6xl">Table {order.tableId}</h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {showTimer && (
            <TicketTimer createdAt={order.createdAt} reduced={reduced} done={order.status === 'SERVED'} />
          )}
          <StatusPill status={order.status} />
        </div>
      </div>

      {allergies.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {allergies.map((flag) => (
            <span
              key={flag}
              className="rounded-full bg-chili px-3 py-1 text-xs font-black uppercase tracking-wide text-bone"
            >
              Allergy · {flag}
            </span>
          ))}
        </div>
      )}

      <div className="ticket-rule my-4" />

      <dl className="grid grid-cols-3 gap-3 sm:gap-6">
        <div>
          <dt className="text-xs text-ash">Items</dt>
          <dd className="mt-1 font-display text-xl tabular-nums">{itemCount}</dd>
        </div>
        <div>
          <dt className="text-xs text-ash">Total</dt>
          <dd className="mt-1 font-display text-xl tabular-nums">{formatPrice(order.total)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ash">On the pass</dt>
          <dd className="mt-1 font-display text-xl tabular-nums">
            {minutes}m <span className="text-xs text-ash">{clock}</span>
          </dd>
        </div>
      </dl>

      <ul className="mt-5 space-y-2">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-3 text-base">
            <span className="min-w-0 truncate font-semibold">
              <span className="mr-2 font-mono text-lg font-black text-saffron tabular-nums">
                {item.quantity}×
              </span>
              {item.menuId}
            </span>
            <span className="shrink-0 tabular-nums text-ash">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      {notes.length > 0 && (
        <div className="mt-4 space-y-2 rounded-xl border border-saffron/60 bg-saffron/10 px-4 py-3">
          {notes.map((item) => (
            <p key={item.id} className="text-sm font-semibold leading-6 text-saffron">
              Note · {item.specialInstructions}
            </p>
          ))}
        </div>
      )}

      {children && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">{children}</div>
      )}
    </article>
  );
}

export function BoardStates({
  loading,
  error,
  count,
  emptyCopy,
  onRetry,
}: {
  loading: boolean;
  error: string | null;
  count: number;
  emptyCopy: string;
  onRetry: () => void;
}) {
  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading tickets">
        {[0, 1, 2].map((row) => (
          <div key={row} className="border border-line bg-panel/60 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-8 w-44" />
            <div className="mt-5 grid grid-cols-3 gap-3">
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
            </div>
          </div>
        ))}
        <span className="sr-only">Loading tickets</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="border border-chili/50 bg-chili/5 p-6">
        <p className="font-display text-2xl text-chili">The line went quiet.</p>
        <p className="mt-2 text-sm text-ash">{error}</p>
        <Button variant="ghost" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="border-y border-line py-16 text-center">
        <p className="font-display text-2xl">Nothing on the board.</p>
        <p className="mt-2 text-sm text-ash">{emptyCopy}</p>
      </div>
    );
  }

  return null;
}

export default function StaffOrders() {
  const reduced = useReducedMotion();
  const { orders, setOrders, loading, error, reload } = useOrderFeed('/api/orders', 'order:status:updated');
  const { pending, run } = useTicketAction(orders, setOrders, reload);
  const open = orders.filter((order) => order.status !== 'SERVED' && order.status !== 'CANCELLED').length;
  const ready = orders.filter((order) => order.status === 'READY').length;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <BoardHeader
        eyebrow="Service board · live"
        title="Orders in motion"
        description="Every open ticket from table to pass. Move a status and the kitchen and floor see it straight away."
        counts={[
          { label: 'Open tickets', value: open, tone: 'saffron' },
          { label: 'Ready to serve', value: ready, tone: 'mint' },
          { label: 'On the board', value: orders.length, tone: 'ash' },
        ]}
        reduced={reduced}
      >
        <Link href="/chef" className="text-xs text-bone hover:text-saffron">
          Kitchen board
        </Link>
        <Link href="/waiter" className="text-xs text-bone hover:text-saffron">
          Floor board
        </Link>
        <Link href="/staff/login" className="text-xs text-ash hover:text-saffron">
          Switch staff account
        </Link>
      </BoardHeader>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="space-y-5">
          <BoardStates
            loading={loading}
            error={error}
            count={orders.length}
            emptyCopy="New tickets land here as soon as a table orders."
            onRetry={() => void reload()}
          />
          {orders.map((order) => (
            <OrderTicket
              key={order.id}
              order={order}
              reduced={reduced}
              accent={order.status === 'READY' ? 'mint' : order.status === 'CANCELLED' ? 'chili' : 'saffron'}
            >
              <label htmlFor={`status-${order.id}`} className="text-xs text-ash">
                Status
              </label>
              <select
                id={`status-${order.id}`}
                value={order.status}
                disabled={Boolean(pending[order.id])}
                onChange={(event) => {
                  const status = event.target.value as OrderStatus;
                  void run({
                    id: order.id,
                    label: 'Update status',
                    path: `/api/orders/${order.id}/status`,
                    method: 'patch',
                    body: { status },
                    next: { status },
                  });
                }}
                className="field w-auto py-2 text-sm"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABEL[status]}
                  </option>
                ))}
              </select>
              {pending[order.id] && <span className="text-xs text-saffron">Saving…</span>}
            </OrderTicket>
          ))}
        </div>

        <aside className="h-fit border-l-2 border-line pl-4 text-xs leading-6 text-ash lg:sticky lg:top-24">
          <p className="font-display text-sm text-bone">The flow</p>
          <ol className="mt-3 space-y-2">
            <li>1 · Accepted at the pass</li>
            <li>2 · Kitchen starts the ticket</li>
            <li>3 · Food is ready to collect</li>
            <li>4 · Floor serves the table</li>
          </ol>
          <div className="ticket-rule my-5" />
          <p>Status changes save instantly. If one fails, the ticket returns to its last state.</p>
        </aside>
      </div>
    </main>
  );
}
