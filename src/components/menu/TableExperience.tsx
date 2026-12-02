'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Socket } from 'socket.io-client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, Gamepad2, ReceiptText } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { useSocketEvent } from '@/lib/hooks';
import { springs } from '@/lib/motion';
import { readTasteProfile } from '@/lib/taste-profile';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setLiveStatus } from '@/store/slices/orderSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { MenuGrid } from '@/components/menu/MenuGrid';
import { CartPanel } from '@/components/orders/CartPanel';
import { OrderTracker } from '@/components/orders/OrderTracker';
import { CallWaiterButton } from '@/components/waiter/CallWaiterButton';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { Welcome } from './Welcome';
import type { OrderStatus } from '@/types';

export function TableExperience({ tableId }: { tableId: string }) {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.menu.error);
  const cartCount = useAppSelector((state) =>
    state.order.cart.reduce((sum, line) => sum + line.quantity, 0),
  );
  const activeOrder = useAppSelector((state) => state.order.activeOrder);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [started, setStarted] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [taste, setTaste] = useState(() => readTasteProfile());
  const reduced = useReducedMotion();

  useEffect(() => {
    setSocket(getSocket());
    const syncTaste = () => setTaste(readTasteProfile());
    window.addEventListener('the-pass:taste', syncTaste);
    return () => window.removeEventListener('the-pass:taste', syncTaste);
  }, []);

  useSocketEvent<{ orderId: string; status: OrderStatus }>(
    'order:status:updated',
    (payload) => dispatch(setLiveStatus(payload)),
    socket,
  );

  useSocketEvent<{ message: string }>(
    'call:waiter',
    (payload) =>
      dispatch(
        pushToast({
          tone: 'info',
          title: 'Waiter on the way',
          detail: payload.message || 'Someone will be at your table shortly.',
        }),
      ),
    socket,
  );

  return (
    <>
      <AnimatePresence mode="wait">
        {!started ? (
          <motion.div
            key="welcome"
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            transition={springs.soft}
          >
            <Welcome tableId={tableId} onStart={() => setStarted(true)} />
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.soft}
          >
            <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
              <div className="glass-panel flex flex-wrap items-end justify-between gap-5 p-5 sm:p-6">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2" aria-hidden>
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint/60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
                    </span>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Live table</p>
                  </div>
                  <h1 className="mt-2 font-display text-4xl font-bold leading-none sm:text-5xl">
                    Table {tableId}
                  </h1>
                  <p className="mt-2 max-w-md text-sm leading-6 text-ash">
                    The table is yours. Turn the dishes, lift a cloche, and send the ticket when you are ready.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-ink/50 px-3 py-1.5 text-[11px] font-semibold text-ash">
                      <Flame className="h-3.5 w-3.5 text-chili" aria-hidden />
                      Heat {taste.heat}/5
                    </span>
                    <SpiceMeter level={taste.heat} compact />
                    {taste.allergies.length > 0 && (
                      <span className="rounded-full border border-chili/40 bg-chili/10 px-3 py-1.5 text-[11px] font-semibold text-chili">
                        Avoids {taste.allergies.join(' · ')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/games/start"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-ink/60 px-4 text-sm font-semibold text-bone transition-colors hover:border-saffron hover:text-saffron"
                  >
                    <Gamepad2 className="h-4 w-4" aria-hidden />
                    Play the wait
                  </Link>
                  <CallWaiterButton tableId={tableId} inline />
                </div>
              </div>

              {error && (
                <div className="mt-6 rounded-card border border-chili/50 bg-chili/10 p-4 text-sm text-chili">
                  {error}. Check the API connection and try again.
                </div>
              )}

              <div className="mt-8">
                <MenuGrid tableId={encodeURIComponent(tableId)} />
              </div>
            </main>

            {activeOrder && !cartOpen && (
              <div className="mx-auto mt-8 max-w-6xl px-4 pb-32 sm:px-6">
                <OrderTracker order={activeOrder} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {started && (
        <>
          <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-panel/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ash">Table {tableId}</p>
                <p className="text-sm font-bold tabular-nums">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} on your ticket
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open order, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-saffron px-6 text-sm font-bold text-ink shadow-lift transition-colors hover:bg-chili hover:text-bone"
              >
                <ReceiptText className="h-4 w-4" aria-hidden />
                View order
              </button>
            </div>
          </div>

          <CartPanel tableId={tableId} open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
      )}
    </>
  );
}
