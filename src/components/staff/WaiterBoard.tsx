'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  BoardHeader,
  BoardStates,
  OrderTicket,
  shortTicket,
  useOrderFeed,
  useTicketAction,
} from '@/components/staff/StaffOrders';
import { useReducedMotion, useSocketEvent } from '@/lib/hooks';
import { springs } from '@/lib/motion';
import { getSocket } from '@/lib/socket';
import { cn } from '@/lib/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { pushToast } from '@/store/slices/uiSlice';
import type { Order } from '@/types';

interface WaiterCall {
  tableId?: string;
  message?: string;
}

type TileTone = 'amber' | 'green' | 'neutral';

const TILE_CLASS: Record<TileTone, string> = {
  amber: 'border-saffron bg-saffron/10 text-saffron',
  green: 'border-mint bg-mint/10 text-mint',
  neutral: 'border-line bg-panel/70 text-bone',
};

const TILE_LABEL: Record<TileTone, string> = {
  amber: 'Ready to serve',
  green: 'Served',
  neutral: 'Active',
};

function toneFor(tableOrders: Order[]): TileTone {
  const open = tableOrders.filter((order) => order.status !== 'SERVED' && order.status !== 'CANCELLED');
  if (open.some((order) => order.status === 'READY')) return 'amber';
  if (open.length === 0 && tableOrders.some((order) => order.status === 'SERVED')) return 'green';
  return 'neutral';
}

export function WaiterBoard() {
  const reduced = useReducedMotion();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const socket = useMemo(() => getSocket(), []);
  const { orders, setOrders, loading, error, reload } = useOrderFeed('/waiter/orders', 'call:waiter');
  const { pending, run } = useTicketAction(orders, setOrders, reload);
  const [called, setCalled] = useState<Record<string, number>>({});
  const [mineOnly, setMineOnly] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  useSocketEvent<WaiterCall>('call:waiter', (payload) => {
    if (payload.tableId) {
      const tableId = payload.tableId;
      setCalled((current) => ({ ...current, [tableId]: Date.now() }));
    }
    dispatch(
      pushToast({
        tone: 'info',
        title: 'Table called',
        detail: `${payload.tableId ?? 'A table'} · ${payload.message ?? 'Waiter requested'}`,
      }),
    );
  }, socket);

  useEffect(() => {
    const ids = Object.keys(called);
    if (ids.length === 0) return;
    const timers = ids.map((tableId) =>
      window.setTimeout(() => {
        setCalled((current) => {
          if (!current[tableId]) return current;
          const next = { ...current };
          delete next[tableId];
          return next;
        });
      }, 20_000),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [called]);

  const unassigned = orders.filter((order) => !order.assignedWaiterId).length;
  const ready = orders.filter((order) => order.status === 'READY').length;
  const mine = orders.filter((order) => order.assignedWaiterId === user?.id).length;
  const canFilter = Boolean(user && orders.some((order) => Boolean(order.assignedWaiterId)));
  const visible = mineOnly && user ? orders.filter((order) => order.assignedWaiterId === user.id) : orders;
  const byTable = new Map<string, Order[]>();
  for (const order of visible) {
    const list = byTable.get(order.tableId);
    if (list) list.push(order);
    else byTable.set(order.tableId, [order]);
  }
  const tables = [...byTable.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  const sheetOrders = selectedTable
    ? orders.filter(
        (order) =>
          order.tableId === selectedTable && order.status !== 'SERVED' && order.status !== 'CANCELLED',
      )
    : [];

  function assign(order: Order) {
    void run({
      id: order.id,
      label: 'Assign to me',
      path: `/waiter/orders/${order.id}/assign`,
      next: user ? { assignedWaiterId: user.id } : {},
    });
  }

  function deliver(order: Order) {
    void run({
      id: order.id,
      label: 'Mark served',
      path: `/waiter/orders/${order.id}/deliver`,
      next: { status: 'SERVED' },
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <BoardHeader
        eyebrow="Floor · live calls"
        title="Tables on your floor"
        description="Pick up a ticket, wait for the kitchen, then serve it. A table call refreshes this board on its own."
        counts={[
          { label: 'Unassigned', value: unassigned, tone: 'saffron' },
          { label: 'Ready to serve', value: ready, tone: 'mint' },
          { label: 'Your tables', value: mine, tone: 'ash' },
        ]}
        reduced={reduced}
      >
        <Link href="/staff/orders" className="text-xs text-bone hover:text-saffron">
          All orders
        </Link>
        <Link href="/chef" className="text-xs text-ash hover:text-saffron">
          Kitchen board
        </Link>
      </BoardHeader>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ash">Tap a table to see its tickets.</p>
        {canFilter && (
          <button
            type="button"
            aria-pressed={mineOnly}
            onClick={() => {
              setMineOnly((current) => !current);
              setSelectedTable(null);
            }}
            className={cn(
              'rounded-full border px-5 py-2 text-sm font-bold transition-colors',
              mineOnly
                ? 'border-saffron bg-saffron text-ink'
                : 'border-line bg-panel text-bone hover:border-saffron hover:text-saffron',
            )}
          >
            {mineOnly ? 'My tables only · on' : 'My tables only'}
          </button>
        )}
      </div>

      <div className="mt-6">
        <BoardStates
          loading={loading}
          error={error}
          count={orders.length}
          emptyCopy="No tickets need the floor right now."
          onRetry={() => void reload()}
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tables.map(([tableId, tableOrders]) => {
          const tone = toneFor(tableOrders);

          return (
            <motion.button
              key={tableId}
              type="button"
              onClick={() => setSelectedTable(tableId)}
              whileTap={reduced ? undefined : { scale: 0.96 }}
              transition={springs.press}
              className={cn(
                'relative flex min-h-40 flex-col justify-between rounded-card border-2 p-5 text-left shadow-ticket',
                TILE_CLASS[tone],
              )}
            >
              {called[tableId] && (
                <span
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute -inset-1 rounded-card border-4 border-saffron',
                    !reduced && 'animate-pulseDot',
                  )}
                />
              )}
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-widest">Table</span>
                {called[tableId] && (
                  <span className="rounded-full bg-saffron px-2 py-0.5 text-[10px] font-black uppercase text-ink">
                    Call
                  </span>
                )}
              </div>
              <span className="font-display text-5xl leading-none tabular-nums sm:text-6xl">{tableId}</span>
              <div className="flex items-end justify-between gap-2 text-sm font-bold">
                <span>{TILE_LABEL[tone]}</span>
                <span className="rounded-full border border-line bg-ink/30 px-2 py-0.5 text-xs tabular-nums">
                  {tableOrders.length} orders
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {mineOnly && tables.length === 0 && !loading && !error && (
        <p className="mt-6 rounded-card border border-line bg-panel/60 p-6 text-center text-sm text-ash">
          No tables are assigned to you right now.
        </p>
      )}

      <aside className="mt-8 h-fit border-l-2 border-line pl-4 text-xs leading-6 text-ash lg:sticky lg:top-24">
        <p className="font-display text-sm text-bone">Floor notes</p>
        <p className="mt-3">Assignment puts your name on the ticket. Service stays with you until it is served.</p>
        <div className="ticket-rule my-5" />
        <p>Mark served unlocks when the kitchen calls the plate ready.</p>
        <div className="ticket-rule my-5" />
        <p>{user ? `Signed in as ${user.name}.` : 'Sign in as staff to take tables.'}</p>
      </aside>

      <AnimatePresence>
        {selectedTable && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTable(null)}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={`Orders for table ${selectedTable}`}
              onClick={(event) => event.stopPropagation()}
              initial={reduced ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: '100%' }}
              transition={springs.soft}
              className="glass max-h-[85dvh] w-full max-w-3xl overflow-y-auto rounded-b-none border-b-0 p-5 sm:p-8"
            >
              <header className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-ash">Table</p>
                  <h2 className="font-display text-4xl leading-none sm:text-5xl">{selectedTable}</h2>
                </div>
                <Button
                  variant="ghost"
                  size="lg"
                  aria-label="Close table orders"
                  onClick={() => setSelectedTable(null)}
                >
                  <X className="h-5 w-5" aria-hidden />
                  Close
                </Button>
              </header>

              <div className="mt-5 space-y-4">
                {sheetOrders.length === 0 && (
                  <p className="rounded-card border border-line bg-panel/60 p-6 text-center text-sm text-ash">
                    No active tickets for this table.
                  </p>
                )}
                {sheetOrders.map((order) => {
                  const working = Boolean(pending[order.id]);
                  const isMine = Boolean(user && order.assignedWaiterId === user.id);

                  return (
                    <OrderTicket
                      key={order.id}
                      order={order}
                      reduced={reduced}
                      accent={order.status === 'READY' ? 'mint' : 'saffron'}
                    >
                      {order.assignedWaiterId && (
                        <p className="text-sm font-semibold text-ash">
                          Assigned · {isMine ? 'you' : shortTicket(order.assignedWaiterId)}
                        </p>
                      )}
                      {!order.assignedWaiterId && (
                        <Button size="md" variant="ghost" disabled={working} onClick={() => assign(order)}>
                          Assign to me
                        </Button>
                      )}
                      {order.assignedWaiterId && order.status !== 'SERVED' && (
                        <Button
                          size="md"
                          disabled={working || order.status !== 'READY'}
                          title={order.status !== 'READY' ? 'Wait for the kitchen to mark it ready' : undefined}
                          onClick={() => deliver(order)}
                        >
                          Mark served
                        </Button>
                      )}
                      {working && <span className="text-xs text-saffron">Saving…</span>}
                    </OrderTicket>
                  );
                })}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
