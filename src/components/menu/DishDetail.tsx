'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChefHat, Flame, Minus, Plus, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart, setQuantity } from '@/store/slices/orderSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { cn, formatPrice } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import type { MenuItem } from '@/types';

export function DishDetail({
  item,
  suggestions = [],
  onClose,
  onPick,
}: {
  item: MenuItem | null;
  suggestions?: MenuItem[];
  onClose: () => void;
  onPick?: (item: MenuItem) => void;
}) {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  const [note, setNote] = useState('');
  const inCart = useAppSelector((state) =>
    item ? (state.order.cart.find((line) => line.menuId === item.id)?.quantity ?? 0) : 0,
  );

  useEffect(() => {
    if (!item) return;
    setNote('');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const add = () => {
    if (!item) return;
    dispatch(
      addToCart({
        menuId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        specialInstructions: note.trim() || undefined,
      }),
    );
    dispatch(pushToast({ tone: 'success', title: `${item.name} added`, detail: 'It is on your ticket.' }));
    playSound('pop');
    vibrate(10);
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            key="detail-scrim"
            className="fixed inset-0 z-40 bg-ink/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.section
            key="detail-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${item.name} details`}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-stage border border-line bg-panel shadow-ticket sm:bottom-6 sm:rounded-stage"
            initial={reduced ? false : { y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={springs.soft}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <div className="flex items-center gap-2">
                <ChefHat className="h-4 w-4 text-saffron" aria-hidden />
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ash">Lift the cloche</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish details"
                className="grid h-11 w-11 place-items-center rounded-full text-ash hover:text-bone"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <motion.div layoutId={`dish-visual-${item.id}`} className="relative grid h-52 place-items-center overflow-hidden rounded-card border border-line bg-[radial-gradient(circle_at_50%_30%,rgba(255,182,39,0.24),rgba(27,23,21,0.9)_62%)]">
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,243,223,0.05),transparent_38%)]" aria-hidden />
                <span className="absolute inset-x-[18%] bottom-6 h-5 rounded-[50%] border border-bone/20 bg-bone/5 blur-[1px]" />
                <motion.span
                  className="relative grid h-28 w-28 place-items-center rounded-full border border-bone/20 bg-[radial-gradient(circle_at_40%_32%,#F7E8C8,#B99B72_70%)] shadow-[0_18px_34px_-14px_rgba(0,0,0,0.8)]"
                  animate={reduced ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden
                >
                  <span
                    className={cn(
                      'h-14 w-14 rounded-full bg-[radial-gradient(circle_at_38%_30%,#FFB627,#B53422_78%)]',
                      item.spiceLevel >= 4 && 'heat-edge',
                    )}
                  />
                  <Flame className="absolute h-6 w-6 text-bone/70" aria-hidden />
                </motion.span>
                <div className="absolute left-4 top-4 flex gap-2">
                  {item.isDeal && <span className="rounded-full bg-saffron px-3 py-1 text-xs font-black text-ink">Deal</span>}
                  {item.spiceLevel >= 4 && <span className="rounded-full border border-chili/40 bg-chili/15 px-3 py-1 text-xs font-black text-chili">Fiery</span>}
                </div>
              </motion.div>

              <div className="mt-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-display text-3xl font-bold leading-tight text-bone">{item.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-ash">{item.description}</p>
                </div>
                <span className="shrink-0 rounded-full border border-saffron/20 bg-saffron/10 px-4 py-2 font-display text-2xl text-saffron tabular">{formatPrice(item.price)}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SpiceMeter level={item.spiceLevel} />
                {item.allergyInfo.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-chili/40 bg-chili/10 px-3 py-1.5 text-xs font-semibold text-chili">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden />
                    {item.allergyInfo.join(' · ')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 px-3 py-1.5 text-xs font-semibold text-mint">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden />
                    No listed allergens
                  </span>
                )}
              </div>

              <label className="mt-5 block">
                <span className="mb-1.5 block text-xs font-semibold text-ash">Anything the pass should know?</span>
                <input
                  className="field text-sm"
                  placeholder="No onions, extra sauce, allergy note…"
                  maxLength={300}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>

              {suggestions.length > 0 && (
                <div className="mt-6 border-t border-line/70 pt-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-saffron" aria-hidden />
                    <p className="text-micro font-bold uppercase tracking-[0.18em] text-saffron">Pairs well with</p>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {suggestions.map((pick) => (
                      <button
                        key={pick.id}
                        type="button"
                        onClick={() => onPick?.(pick)}
                        className="flex items-center justify-between gap-3 rounded-control border border-line/70 bg-ink/40 p-3 text-left transition-colors hover:border-saffron/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-bone">{pick.name}</p>
                          <p className="mt-0.5 text-xs text-ash">Complete your table</p>
                        </div>
                        <span className="font-display text-sm text-saffron tabular">{formatPrice(pick.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
              {inCart === 0 ? (
                <button
                  type="button"
                  onClick={add}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-saffron px-6 text-base font-bold text-ink shadow-lift transition-colors hover:bg-chili hover:text-bone"
                >
                  <Plus className="h-5 w-5" aria-hidden />
                  Add to order · {formatPrice(item.price)}
                </button>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-ash">
                    <span className="font-display text-xl text-bone">{inCart}</span> on your ticket
                  </p>
                  <div className="flex items-center gap-1 rounded-full border border-line bg-ink p-1">
                    <button
                      type="button"
                      className="grid h-12 w-12 place-items-center rounded-full text-ash hover:text-bone"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => {
                        dispatch(setQuantity({ menuId: item.id, quantity: inCart - 1 }));
                        playSound('pop');
                        vibrate(8);
                      }}
                    >
                      <Minus className="h-4 w-4" aria-hidden />
                    </button>
                    <span className="min-w-8 text-center font-display font-bold text-saffron">{inCart}</span>
                    <button
                      type="button"
                      className="grid h-12 w-12 place-items-center rounded-full text-saffron hover:text-bone"
                      aria-label={`Add one more ${item.name}`}
                      onClick={() => {
                        dispatch(
                          addToCart({
                            menuId: item.id,
                            name: item.name,
                            price: item.price,
                            quantity: 1,
                            specialInstructions: note.trim() || undefined,
                          }),
                        );
                        playSound('pop');
                        vibrate(8);
                      }}
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
