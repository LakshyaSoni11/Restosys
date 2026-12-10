'use client';

import { useState, type DragEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import {
  BoardHeader,
  BoardStates,
  OrderTicket,
  useOrderFeed,
  useTicketAction,
} from '@/components/staff/StaffOrders';
import { useReducedMotion } from '@/lib/hooks';
import { enter, springs } from '@/lib/motion';
import { cn } from '@/lib/ui';
import type { Order, OrderStatus } from '@/types';

type ColumnKey = 'CONFIRMED' | 'PREPARING' | 'READY';

const COLUMNS: { key: ColumnKey; label: string; hint: string; text: string; top: string }[] = [
  { key: 'CONFIRMED', label: 'Confirmed', hint: 'Accepted at the pass', text: 'text-saffron', top: 'border-t-saffron' },
  { key: 'PREPARING', label: 'Preparing', hint: 'On the pass now', text: 'text-chili', top: 'border-t-chili' },
  { key: 'READY', label: 'Ready', hint: 'Collect and serve', text: 'text-mint', top: 'border-t-mint' },
];

function columnOf(order: Order): ColumnKey {
  if (order.status === 'PREPARING') return 'PREPARING';
  if (order.status === 'READY') return 'READY';
  return 'CONFIRMED';
}

export function ChefBoard() {
  const reduced = useReducedMotion();
  const { orders, setOrders, loading, error, reload } = useOrderFeed('/chef/tickets', 'kitchen:ticket:new');
  const { pending, run } = useTicketAction(orders, setOrders, reload);
  const [dropTarget, setDropTarget] = useState<ColumnKey | null>(null);
  const toStart = orders.filter((order) => order.status === 'PENDING' || order.status === 'CONFIRMED').length;
  const cooking = orders.filter((order) => order.status === 'PREPARING').length;
  const ready = orders.filter((order) => order.status === 'READY').length;
  const active = orders.filter((order) => order.status !== 'SERVED' && order.status !== 'CANCELLED');
  const motionProps = reduced
    ? {}
    : { variants: enter, initial: 'hidden' as const, animate: 'show' as const, exit: 'exit' as const };

  function setStatus(order: Order, status: OrderStatus, label: string) {
    void run({
      id: order.id,
      label,
      path: `/chef/orders/${order.id}/status`,
      method: 'patch',
      body: { status },
      next: { status },
    });
  }

  function complete(order: Order) {
    void run({
      id: order.id,
      label: 'Mark ready',
      path: `/chef/orders/${order.id}/complete`,
      next: { status: 'READY' },
    });
  }

  function moveTo(order: Order, column: ColumnKey) {
    if (column === 'READY') {
      if (order.status !== 'READY') complete(order);
      return;
    }
    if (column === 'PREPARING') {
      if (order.status !== 'PREPARING') {
        setStatus(order, 'PREPARING', order.status === 'READY' ? 'Reopen ticket' : 'Start ticket');
      }
      return;
    }
    if (order.status !== 'CONFIRMED' && order.status !== 'PENDING') {
      setStatus(order, 'CONFIRMED', 'Move to confirmed');
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>, column: ColumnKey) {
    event.preventDefault();
    setDropTarget(null);
    const order = orders.find((item) => item.id === event.dataTransfer.getData('text/plain'));
    if (order) moveTo(order, column);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <BoardHeader
        eyebrow="Kitchen · live tickets"
        title="On the pass"
        description="Tickets arrive here the moment a table orders. Start a ticket, then hand it over when the plate is ready."
        counts={[
          { label: 'To start', value: toStart, tone: 'saffron' },
          { label: 'Cooking', value: cooking, tone: 'chili' },
          { label: 'Ready', value: ready, tone: 'mint' },
        ]}
        reduced={reduced}
      >
        <Link href="/staff/orders" className="text-xs text-bone hover:text-saffron">
          All orders
        </Link>
        <Link href="/waiter" className="text-xs text-ash hover:text-saffron">
          Floor board
        </Link>
      </BoardHeader>

      <div className="mt-8">
        <BoardStates
          loading={loading}
          error={error}
          count={orders.length}
          emptyCopy="The kitchen is clear. New tickets ring in automatically."
          onRetry={() => void reload()}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {COLUMNS.map((column) => {
          const list = active.filter((order) => columnOf(order) === column.key);

          return (
            <section
              key={column.key}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                if (dropTarget !== column.key) setDropTarget(column.key);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget(null);
              }}
              onDrop={(event) => handleDrop(event, column.key)}
              className={cn(
                'flex min-h-[24rem] flex-col rounded-card border border-t-2 border-line bg-panel/40 p-4 transition-colors sm:p-5',
                column.top,
                dropTarget === column.key && 'border-saffron bg-saffron/10',
              )}
            >
              <header className="flex items-end justify-between gap-3 border-b border-line pb-4">
                <div>
                  <h2 className={cn('font-display text-2xl font-bold', column.text)}>{column.label}</h2>
                  <p className="mt-1 text-xs text-ash">{column.hint}</p>
                </div>
                <span className="font-display text-4xl tabular-nums text-bone">{list.length}</span>
              </header>

              <div className="mt-4 flex-1 space-y-4">
                <AnimatePresence initial={false} mode="popLayout">
                  {list.map((order) => {
                    const working = Boolean(pending[order.id]);
                    const created = new Date(order.createdAt);
                    const isNew =
                      !Number.isNaN(created.getTime()) && Date.now() - created.getTime() < 30_000;

                    return (
                      <motion.div
                        key={order.id}
                        layout={!reduced}
                        transition={reduced ? undefined : { layout: springs.glide }}
                        {...motionProps}
                      >
                        <div
                          draggable={!working}
                          title={working ? 'Saving ticket' : 'Drag to another column'}
                          onDragStart={(event: DragEvent<HTMLDivElement>) => {
                            event.dataTransfer.setData('text/plain', order.id);
                            event.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => setDropTarget(null)}
                          className={cn('relative', !working && 'cursor-grab active:cursor-grabbing')}
                        >
                          <OrderTicket
                            order={order}
                            reduced={reduced}
                            showTimer
                            accent={
                              order.status === 'READY'
                                ? 'mint'
                                : order.status === 'PREPARING'
                                  ? 'chili'
                                  : 'saffron'
                            }
                          >
                            {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={working}
                                onClick={() => setStatus(order, 'PREPARING', 'Start ticket')}
                              >
                                Start ticket
                              </Button>
                            )}
                            {order.status === 'PREPARING' && (
                              <Button size="sm" disabled={working} onClick={() => complete(order)}>
                                Mark ready
                              </Button>
                            )}
                            {order.status === 'READY' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={working}
                                onClick={() => setStatus(order, 'PREPARING', 'Reopen ticket')}
                              >
                                Reopen ticket
                              </Button>
                            )}
                            {working && <span className="text-xs text-saffron">Saving…</span>}
                            {!working && (
                              <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-ash">
                                Move
                                <select
                                  className="rounded-md border border-line bg-ink px-2 py-1 text-xs text-bone"
                                  value={column.key}
                                  onChange={(e) => moveTo(order, e.target.value as ColumnKey)}
                                  aria-label={`Move ticket for table ${order.tableId}`}
                                >
                                  {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                                </select>
                              </label>
                            )}
                          </OrderTicket>
                          {!reduced && isNew && (
                            <motion.span
                              aria-hidden
                              className="pointer-events-none absolute inset-0 ring-2 ring-saffron"
                              initial={{ opacity: 0.9 }}
                              animate={{ opacity: 0 }}
                              transition={{ duration: 1.4, ease: 'easeOut' }}
                            />
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {list.length === 0 && (
                  <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ash">
                    Drop a ticket here
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <aside className="mt-8 h-fit border-l-2 border-line pl-4 text-xs leading-6 text-ash lg:sticky lg:top-24">
        <p className="font-display text-sm text-bone">Kitchen notes</p>
        <p className="mt-3">Special instructions sit under each ticket in saffron.</p>
        <div className="ticket-rule my-5" />
        <p>Time on the pass counts from the moment the table ordered.</p>
        <div className="ticket-rule my-5" />
        <p>A failed action puts the ticket back where it was.</p>
      </aside>
    </main>
  );
}
