'use client';

import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, Minus, Plus, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart, setQuantity } from '@/store/slices/orderSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { cn, formatPrice } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import type { MenuItem } from '@/types';

export function allergyBadge(allergy: string): { icon: string; label: string } {
  const key = allergy.toLowerCase();
  if (key.includes('peanut')) return { icon: '🥜', label: 'Peanut' };
  if (key.includes('tree nut') || key.includes('nut')) return { icon: '🌰', label: 'Nuts' };
  if (key.includes('dairy') || key.includes('milk') || key.includes('cheese'))
    return { icon: '🥛', label: 'Dairy' };
  if (key.includes('gluten') || key.includes('wheat')) return { icon: '🌾', label: 'Gluten' };
  if (key.includes('shrimp') || key.includes('prawn') || key.includes('shellfish'))
    return { icon: '🦐', label: 'Shellfish' };
  if (key.includes('egg')) return { icon: '🥚', label: 'Egg' };
  if (key.includes('soy')) return { icon: '🫘', label: 'Soy' };
  if (key.includes('fish')) return { icon: '🐟', label: 'Fish' };
  if (key.includes('sesame')) return { icon: '🫓', label: 'Sesame' };
  return { icon: '🍽️', label: allergy.length > 10 ? `${allergy.slice(0, 9)}…` : allergy };
}

type MenuVisual = MenuItem & { image?: string; imageUrl?: string };

export function MenuItemCard({
  item,
  onOpen,
}: {
  item: MenuItem;
  onOpen?: (item: MenuItem) => void;
}) {
  const visual = item as MenuVisual;
  const image = visual.imageUrl || visual.image;
  const dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState('');
  const [flight, setFlight] = useState<{
    id: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
  } | null>(null);
  const inCart = useAppSelector((state) =>
    state.order.cart.find((line) => line.menuId === item.id)?.quantity ?? 0,
  );
  const flyToCart = () => {
    if (reduced) return;
    const from = cardRef.current?.getBoundingClientRect();
    const to = document.getElementById('cart-target')?.getBoundingClientRect();
    if (!from || !to) return;
    const x = from.left + from.width * 0.8;
    const y = from.top + 24;
    setFlight({
      id: Date.now(),
      x,
      y,
      dx: to.left + to.width / 2 - x,
      dy: to.top + to.height / 2 - y,
    });
  };

  const add = () => {
    dispatch(
      addToCart({
        menuId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        specialInstructions: note.trim() || undefined,
      }),
    );
    dispatch(pushToast({ tone: 'success', title: `${item.name} added`, detail: 'Review it in your order.' }));
    playSound('pop');
    vibrate(10);
    flyToCart();
  };

  const line = { menuId: item.id, name: item.name, price: item.price, quantity: 1, specialInstructions: note.trim() || undefined };

  return (
    <article
      ref={cardRef}
      className={cn('rim-card group p-4 transition-colors sm:p-5', inCart > 0 && 'border-saffron/60')}
    >
      <motion.button
        layoutId={onOpen ? `dish-visual-${item.id}` : undefined}
        type="button"
        onClick={() => onOpen?.(item)}
        disabled={!onOpen}
        aria-label={onOpen ? `Open ${item.name} details` : undefined}
        className="relative mt-1 flex h-32 w-full items-center justify-center overflow-hidden rounded-card border border-line/60 bg-[radial-gradient(circle_at_50%_38%,rgba(255,182,39,0.2),rgba(27,23,21,0.92)_68%)] disabled:cursor-default"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={item.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-85" />
        ) : null}
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,16,15,0.08),rgba(18,16,15,0.55))]" aria-hidden />
        <span className="absolute inset-x-[24%] bottom-6 h-4 rounded-[50%] border border-bone/15 bg-bone/5" aria-hidden />
        <motion.span
          className="relative grid h-20 w-20 place-items-center rounded-full border border-bone/20 bg-[radial-gradient(circle_at_40%_32%,#F7E8C8,#B99B72_70%)] shadow-[0_16px_30px_-14px_rgba(0,0,0,0.8)]"
          animate={reduced ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        >
          <span
            className={cn(
              'h-10 w-10 rounded-full bg-[radial-gradient(circle_at_38%_30%,#FFB627,#B53422_78%)]',
              item.spiceLevel >= 4 && 'heat-edge',
            )}
          />
          <Flame className="absolute h-5 w-5 text-bone/70" aria-hidden />
        </motion.span>
        <span className="absolute bottom-2 left-3 rounded-full bg-ink/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-bone backdrop-blur-sm">
          {onOpen ? 'Lift cloche' : 'On the table'}
        </span>
        <div className="absolute right-3 top-3 flex gap-1.5">
          {item.isDeal && (
            <span className="overflow-hidden rounded-full bg-saffron px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-ink shadow-lift">
              <span className="relative z-10">Deal</span>
              <span className="pointer-events-none absolute inset-0 animate-sweep bg-gradient-to-r from-transparent via-white/70 to-transparent" aria-hidden />
            </span>
          )}
          {item.spiceLevel >= 4 && <span className="rounded-full border border-chili/40 bg-chili/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-chili">Fiery</span>}
        </div>
      </motion.button>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[1.35rem] font-semibold leading-tight text-bone">{item.name}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ash">{item.description}</p>
        </div>
        <span className="shrink-0 rounded-full border border-saffron/20 bg-saffron/10 px-3 py-1 font-display text-lg text-saffron tabular">{formatPrice(item.price)}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SpiceMeter level={item.spiceLevel} />
        {item.allergyInfo.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.allergyInfo.map((allergy) => {
              const badge = allergyBadge(allergy);
              return (
                <span
                  key={allergy}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-ink/60 px-2.5 py-1 text-[11px] text-ash"
                >
                  <span aria-hidden>{badge.icon}</span>
                  {badge.label}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {expanded && (
        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-semibold text-ash">Anything we should know?</span>
          <input
            className="field text-sm"
            placeholder="No onions, extra sauce…"
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
        <button
          type="button"
          className="min-h-12 rounded-lg px-3 text-xs font-semibold text-ash hover:text-bone"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Hide note' : 'Add a note'}
        </button>
        <div className="ml-auto">
          <AnimatePresence mode="wait" initial={false}>
            {inCart === 0 ? (
              <motion.button
                key="add"
                type="button"
                onClick={add}
                aria-label={`Add ${item.name} to order`}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-saffron px-5 text-sm font-bold text-ink"
                initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={reduced ? { duration: 0 } : springs.pop}
                whileTap={reduced ? undefined : { scale: 0.94 }}
              >
                <Plus className="h-4 w-4" aria-hidden /> Add
              </motion.button>
            ) : (
              <motion.div
                key="stepper"
                className="flex items-center gap-1 rounded-xl border border-line bg-ink p-1"
                initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={reduced ? { duration: 0 } : springs.pop}
              >
                <button
                  type="button"
                  className="grid h-12 w-12 place-items-center rounded-lg text-ash hover:text-bone"
                  aria-label={`Remove one ${item.name}`}
                  onClick={() => dispatch(setQuantity({ menuId: item.id, quantity: inCart - 1 }))}
                >
                  <Minus className="h-4 w-4" aria-hidden />
                </button>
                <span className="min-w-8 text-center font-display font-bold text-saffron" aria-live="polite">
                  {inCart}
                </span>
                <button
                  type="button"
                  className="grid h-12 w-12 place-items-center rounded-lg text-saffron hover:text-bone"
                  aria-label={`Add one more ${item.name}`}
                  onClick={() => dispatch(addToCart(line))}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {flight &&
        typeof document !== 'undefined' &&
        createPortal(
          <motion.span
            key={flight.id}
            className="pointer-events-none fixed z-[100] text-3xl"
            style={{ left: flight.x, top: flight.y }}
            initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            animate={{ opacity: 0, scale: 0.5, x: flight.dx, y: flight.dy }}
            transition={{ duration: 0.8, ease: 'easeIn' }}
            onAnimationComplete={() => setFlight(null)}
            aria-hidden
          >
            <Sparkles className="h-6 w-6 text-saffron" />
          </motion.span>,
          document.body,
        )}
    </article>
  );
}
