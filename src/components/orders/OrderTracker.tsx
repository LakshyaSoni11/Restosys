'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, Check, ChefHat, ClipboardList, Flame, Sparkles, type LucideIcon } from 'lucide-react';
import { STATUS_LABEL } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { StatusPill } from '@/components/ui/StatusPill';
import type { Order, OrderStatus } from '@/types';

const STEPS: { status: OrderStatus; label: string; icon: LucideIcon }[] = [
  { status: 'PENDING', label: 'In the queue', icon: ClipboardList },
  { status: 'CONFIRMED', label: 'Accepted', icon: Check },
  { status: 'PREPARING', label: 'On the pass', icon: Flame },
  { status: 'READY', label: 'Ready', icon: Bell },
  { status: 'SERVED', label: 'Served', icon: ChefHat },
];

const ORDER: Record<OrderStatus, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY: 3,
  SERVED: 4,
  CANCELLED: 0,
};

const MINUTES: Record<OrderStatus, number> = {
  PENDING: 25,
  CONFIRMED: 20,
  PREPARING: 12,
  READY: 3,
  SERVED: 0,
  CANCELLED: 0,
};

const COPIES = ['The pass has your ticket…', 'Cooking over the flame…', 'Plating something good…', 'Almost at your table…'];
const CIRCUMFERENCE = 2 * Math.PI * 30;

export function OrderTracker({ order }: { order: Order }) {
  const reduced = useReducedMotion();
  const current = ORDER[order.status] ?? 0;
  const progress = order.status === 'SERVED' ? 1 : order.status === 'CANCELLED' ? 0 : current / 4;
  const minutes = MINUTES[order.status] ?? 0;
  const [copyIndex, setCopyIndex] = useState(0);
  const previous = useRef<OrderStatus>(order.status);

  useEffect(() => {
    if (previous.current === order.status) return;
    const wasnt = order.status;
    previous.current = wasnt;
    if (wasnt === 'READY' || wasnt === 'SERVED') {
      playSound('bell');
      vibrate([12, 40, 18]);
    } else if (wasnt !== 'CANCELLED') {
      playSound('pop');
      vibrate(10);
    }
  }, [order.status]);

  useEffect(() => {
    if (reduced || order.status === 'SERVED' || order.status === 'CANCELLED') return;
    const id = window.setInterval(() => setCopyIndex((index) => (index + 1) % COPIES.length), 2800);
    return () => window.clearInterval(id);
  }, [reduced, order.status]);

  const ringLabel =
    order.status === 'CANCELLED'
      ? 'Order cancelled'
      : order.status === 'SERVED'
        ? 'Order served'
        : `${minutes} minutes estimated`;

  return (
    <section className="glass-panel p-4 shadow-ticket">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-saffron" aria-hidden />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ash">
            Ticket {order.id.slice(-6).toUpperCase()}
          </p>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="relative grid h-20 w-20 shrink-0 place-items-center" role="img" aria-label={ringLabel}>
          <svg viewBox="0 0 72 72" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
            <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,243,223,0.1)" strokeWidth="6" />
            <motion.circle
              key={order.status}
              cx="36"
              cy="36"
              r="30"
              fill="none"
              stroke={progress >= 0.75 ? '#3DDC84' : '#FFB627'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              initial={reduced ? false : { strokeDashoffset: CIRCUMFERENCE }}
              animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - progress) }}
              transition={springs.glide}
            />
          </svg>
          <div className="text-center">
            <p className="font-display text-lg font-bold leading-none">
              {order.status === 'CANCELLED' ? '×' : minutes === 0 ? '✓' : minutes}
            </p>
            <p className="text-[10px] text-ash">{minutes === 0 ? 'done' : 'min left'}</p>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-2 overflow-hidden rounded-full bg-line/70">
            <motion.div
              key={`bar-${order.status}`}
              className="relative h-full rounded-full bg-gradient-to-r from-chili via-saffron to-mint"
              initial={reduced ? false : { width: 0 }}
              animate={{ width: `${Math.round(progress * 100)}%` }}
              transition={springs.glide}
            >
              {!reduced && (
                <span className="absolute inset-0 animate-sweep bg-gradient-to-r from-transparent via-bone/40 to-transparent" />
              )}
            </motion.div>
          </div>

          <ol className="mt-4 space-y-1.5">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const done = current > index || order.status === 'SERVED';
              const active = current === index && order.status !== 'SERVED' && order.status !== 'CANCELLED';
              return (
                <li key={step.status} className="flex items-center gap-2.5">
                  <motion.span
                    key={`${step.status}-${active}`}
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                      done
                        ? 'border-mint/60 bg-mint/15 text-mint'
                        : active
                          ? 'border-saffron bg-saffron/15 text-saffron'
                          : 'border-line text-ash opacity-60'
                    }`}
                    animate={
                      active && !reduced
                        ? step.status === 'PREPARING'
                          ? { y: [0, -4, 0], scale: [1, 1.1, 1] }
                          : step.status === 'READY'
                            ? { rotate: [0, -14, 14, 0], scale: [1, 1.1, 1] }
                            : { scale: [1, 1.12, 1] }
                        : { scale: 1 }
                    }
                    transition={
                      active && !reduced ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : springs.soft
                    }
                    aria-hidden
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </motion.span>
                  <span className={`truncate text-xs ${done || active ? 'text-bone' : 'text-ash'}`}>
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={copyIndex}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="text-xs font-semibold text-saffron"
          >
            {COPIES[copyIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-xs text-ash" role="status" aria-live="polite">
          {order.status === 'SERVED' ? 'Enjoy your meal.' : `Status: ${STATUS_LABEL[order.status] ?? order.status}`}
        </p>
        {order.status !== 'SERVED' && order.status !== 'CANCELLED' && (
          <span className="rounded-full border border-line/80 bg-ink/40 px-3 py-1 text-[11px] font-semibold text-ash">
            Need help? Call waiter
          </span>
        )}
      </div>
    </section>
  );
}
