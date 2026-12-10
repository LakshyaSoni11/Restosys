'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { ChefHat, Minus, Plus, ReceiptText, Sparkles, Trash2, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { placeOrder, removeFromCart, setQuantity } from '@/store/slices/orderSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { formatPrice } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { OrderTracker } from './OrderTracker';

export function CartPanel({
  tableId,
  open,
  onClose,
}: {
  tableId: string;
  open: boolean;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const { cart, activeOrder, placing, error } = useAppSelector((state) => state.order);
  const reduced = useReducedMotion();
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [burst, setBurst] = useState(false);
  const [maxDrag, setMaxDrag] = useState(220);
  const trackRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const slideX = useMotionValue(0);
  const count = useMotionValue(total);
  const smooth = useSpring(count, springs.soft);
  const progress = useTransform(slideX, [0, Math.max(1, maxDrag)], [0, 1]);
  const [display, setDisplay] = useState(formatPrice(total));
  useMotionValueEvent(smooth, 'change', (value) => setDisplay(formatPrice(value)));

  useEffect(() => {
    count.set(total);
  }, [count, total]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !trackRef.current) return;
    setMaxDrag(Math.max(120, trackRef.current.clientWidth - 76));
  }, [open]);

  const submit = async () => {
    if (!cart.length || placing) return;
    const note = Object.entries(notes)
      .map(([menuId, text]) => {
        const line = cart.find((item) => item.menuId === menuId);
        return line && text.trim() ? `${line.name}: ${text.trim()}` : '';
      })
      .filter(Boolean)
      .join(' • ');

    const result = await dispatch(placeOrder({ tableId, ...(note ? { note } : {}) }));
    if (placeOrder.fulfilled.match(result)) {
      slideX.set(0);
      playSound('bell');
      vibrate([12, 40, 18]);
      dispatch(pushToast({ tone: 'success', title: 'Order sent', detail: 'The kitchen has your ticket.' }));
      setBurst(true);
      timerRef.current = window.setTimeout(() => {
        setBurst(false);
        onClose();
      }, reduced ? 0 : 750);
    } else {
      slideX.set(0);
      dispatch(pushToast({ tone: 'error', title: 'Order not sent', detail: error ?? 'Try again in a moment.' }));
    }
  };

  const finishSlide = () => {
    if (slideX.get() >= maxDrag * 0.82) {
      void submit();
      return;
    }
    if (reduced) slideX.set(0);
    else void animate(slideX, 0, springs.soft);
  };

  return (
    <AnimatePresence>
      {open
        ? [
            <motion.div
              key="scrim"
              className="fixed inset-0 z-40 bg-ink/75 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              aria-hidden
            />,
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Your order"
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-card border border-line bg-panel shadow-ticket"
              initial={reduced ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: '100%' }}
              transition={springs.soft}
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div className="flex items-center gap-2">
                  <ReceiptText className="h-5 w-5 text-saffron" aria-hidden />
                  <h2 className="font-display text-xl font-bold">Your order</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-line px-3 py-1 text-xs text-ash">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close order"
                    className="grid h-12 w-12 place-items-center rounded-full text-ash hover:text-bone"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <div className="ticket-rule" />

                {cart.length === 0 && !activeOrder ? (
                  <div className="py-12 text-center">
                    <p className="font-display text-lg">Nothing on the ticket yet</p>
                    <p className="mt-1 text-sm text-ash">Add a dish from the menu to get started.</p>
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {cart.map((line) => {
                      const isOpen = expanded === line.menuId;
                      const draft = notes[line.menuId] ?? line.specialInstructions ?? '';
                      return (
                        <li key={line.menuId} className="relative overflow-hidden rounded-xl">
                          <div
                            className="absolute inset-y-0 right-0 flex w-28 items-center justify-center bg-chili/25 text-chili"
                            aria-hidden
                          >
                            <Trash2 className="h-5 w-5" />
                          </div>
                          <motion.div
                            drag={reduced ? false : 'x'}
                            dragConstraints={{ left: -120, right: 0 }}
                            dragElastic={0.18}
                            dragSnapToOrigin
                            onDragEnd={(_, info) => {
                              if (info.offset.x < -90) dispatch(removeFromCart(line.menuId));
                            }}
                            whileDrag={{ scale: 0.98 }}
                            className="relative z-10 rounded-xl border border-line bg-panel p-3 touch-none"
                          >
                            <div className="flex items-start gap-2">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{line.name}</p>
                                {!isOpen && line.specialInstructions && (
                                  <p className="truncate text-xs text-ash">{line.specialInstructions}</p>
                                )}
                                <p className="mt-0.5 text-xs text-saffron">
                                  {formatPrice(line.price * line.quantity)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-line p-0.5">
                                <button
                                  type="button"
                                  className="grid h-12 w-12 place-items-center rounded-full text-ash hover:text-bone"
                                  aria-label={`Remove one ${line.name}`}
                                  onClick={() =>
                                    dispatch(setQuantity({ menuId: line.menuId, quantity: line.quantity - 1 }))
                                  }
                                >
                                  <Minus className="h-4 w-4" aria-hidden />
                                </button>
                                <span className="w-6 text-center text-xs font-bold tabular-nums">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  className="grid h-12 w-12 place-items-center rounded-full text-ash hover:text-bone"
                                  aria-label={`Add one ${line.name}`}
                                  onClick={() =>
                                    dispatch(setQuantity({ menuId: line.menuId, quantity: line.quantity + 1 }))
                                  }
                                >
                                  <Plus className="h-4 w-4" aria-hidden />
                                </button>
                              </div>
                              <button
                                type="button"
                                className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-ash hover:text-chili"
                                aria-label={`Remove ${line.name}`}
                                onClick={() => dispatch(removeFromCart(line.menuId))}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setExpanded(isOpen ? null : line.menuId)}
                              aria-expanded={isOpen}
                              aria-label={`${isOpen ? 'Hide' : 'Edit'} special instructions for ${line.name}`}
                              className="mt-2 min-h-12 w-full text-left text-xs font-semibold text-ash hover:text-saffron"
                            >
                              {isOpen ? 'Hide note' : draft ? 'Edit note' : '+ Add a note'}
                            </button>
                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  id={`note-${line.menuId}`}
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={springs.soft}
                                  className="overflow-hidden"
                                >
                                  <input
                                    className="field"
                                    value={draft}
                                    onChange={(event) =>
                                      setNotes((previous) => ({ ...previous, [line.menuId]: event.target.value }))
                                    }
                                    placeholder="e.g. no onions, extra crispy"
                                    aria-label={`Special instructions for ${line.name}`}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {activeOrder && <OrderTracker order={activeOrder} />}
              </div>

              <div className="border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <div className="rounded-control border border-line/70 bg-ink/35 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-micro font-bold uppercase tracking-[0.16em] text-ash">Table {tableId}</p>
                      <p className="mt-1 text-sm text-ash">Tax and service handled at the pass.</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-ash">Total</p>
                      <p className="font-display text-2xl font-bold tabular-nums text-saffron">
                        {reduced ? formatPrice(total) : display}
                      </p>
                    </div>
                  </div>
                </div>

                {cart.length > 0 && (
                  <div
                    ref={trackRef}
                    className="relative mt-4 h-16 overflow-hidden rounded-full border border-line bg-ink/80"
                  >
                    <motion.span
                      aria-hidden
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-saffron/25 via-ember/20 to-chili/25"
                      style={{ scaleX: progress, transformOrigin: '0% 50%' }}
                    />
                    <span className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-bold text-ash">
                      {placing ? 'Sending ticket…' : 'Slide to Place Order'}
                    </span>
                    <motion.button
                      type="button"
                      drag={reduced ? false : 'x'}
                      dragConstraints={{ left: 0, right: maxDrag }}
                      dragElastic={0.08}
                      style={{ x: slideX }}
                      onDragEnd={finishSlide}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          void submit();
                        }
                      }}
                      disabled={placing}
                      whileTap={reduced ? undefined : { scale: 0.96 }}
                      aria-label="Slide to place order, or press Enter to confirm"
                      className="absolute left-1 top-1 z-10 grid h-14 w-14 touch-none place-items-center rounded-full bg-saffron text-ink shadow-lift disabled:opacity-60"
                    >
                      <ChefHat className="h-6 w-6" aria-hidden />
                    </motion.button>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {burst && (
                  <motion.div
                    className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-ink/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <motion.div
                      className="flex flex-col items-center gap-2 text-mint"
                      initial={reduced ? false : { scale: 0.4, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { scale: [0.4, 1.15, 1], opacity: 1 }}
                      transition={{ duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
                    >
                      <Sparkles className="h-12 w-12" aria-hidden />
                      <p className="font-display text-xl font-bold">Order sent!</p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.aside>,
          ]
        : null}
    </AnimatePresence>
  );
}
