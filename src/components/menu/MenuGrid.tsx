'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChefHat, Search, SlidersHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMenu } from '@/store/slices/menuSlice';
import { Skeleton } from '@/components/ui/Skeleton';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { cn, formatPrice } from '@/lib/ui';
import { enter, safeVariants, springs, stagger } from '@/lib/motion';
import { readTasteProfile } from '@/lib/taste-profile';
import { MenuItemCard } from './MenuItemCard';
import { FilterSheet } from './FilterSheet';
import { DishDetail } from './DishDetail';
import type { MenuItem } from '@/types';

const DishTurntable = dynamic(() => import('@/components/three/DishTurntable'), {
  ssr: false,
  loading: () => (
    <div className="grid h-[18rem] place-items-center sm:h-[22rem]">
      <span className="plate-loader h-16 w-16 animate-plateSpin rounded-full" aria-label="Setting the table" />
    </div>
  ),
});

const FALLBACK_FILTERS = ['All', 'Deals', 'Mild', 'Fiery'];

function categoryOf(item: MenuItem): string | null {
  const value = (item as MenuItem & { category?: string }).category;
  return typeof value === 'string' && value.trim() ? value : null;
}

function matchesCategory(item: MenuItem, category: string): boolean {
  if (category === 'All') return true;
  if (category === 'Deals') return item.isDeal;
  if (category === 'Mild') return item.spiceLevel <= 1;
  if (category === 'Fiery') return item.spiceLevel >= 3;
  return categoryOf(item) === category;
}

export function MenuGrid({ tableId }: { tableId: string }) {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  const { items, loading } = useAppSelector((state) => state.menu);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [maxHeat, setMaxHeat] = useState(() => readTasteProfile().heat);
  const [excluded, setExcluded] = useState<string[]>(() => readTasteProfile().allergies);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    void dispatch(fetchMenu(tableId));
  }, [dispatch, tableId]);

  const categories = useMemo(() => {
    const found = items
      .map(categoryOf)
      .filter((value): value is string => Boolean(value && value !== 'All'));
    return found.length ? ['All', ...Array.from(new Set(found)).sort()] : FALLBACK_FILTERS;
  }, [items]);

  const allergies = useMemo(
    () => Array.from(new Set(items.flatMap((item) => item.allergyInfo))).sort(),
    [items],
  );

  useEffect(() => {
    if (!categories.includes(category)) setCategory('All');
  }, [categories, category]);

  const countFor = (heat: number, excludedAllergies: string[]) => {
    const needle = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        matchesCategory(item, category) &&
        item.spiceLevel <= heat &&
        !item.allergyInfo.some((allergy) => excludedAllergies.includes(allergy)) &&
        (!needle ||
          item.name.toLowerCase().includes(needle) ||
          item.description.toLowerCase().includes(needle) ||
          item.allergyInfo.some((allergy) => allergy.toLowerCase().includes(needle))),
    ).length;
  };

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        matchesCategory(item, category) &&
        item.spiceLevel <= maxHeat &&
        !item.allergyInfo.some((allergy) => excluded.includes(allergy)) &&
        (!needle ||
          item.name.toLowerCase().includes(needle) ||
          item.description.toLowerCase().includes(needle) ||
          item.allergyInfo.some((allergy) => allergy.toLowerCase().includes(needle))),
    );
  }, [items, category, maxHeat, excluded, query]);

  useEffect(() => {
    if (!visible.length) {
      setFocusedId(null);
      return;
    }
    if (!focusedId || !visible.some((item) => item.id === focusedId)) {
      setFocusedId(visible[0].id);
    }
  }, [focusedId, visible]);

  const focused = visible.find((item) => item.id === focusedId) ?? visible[0] ?? null;

  const clearFilters = () => {
    setCategory('All');
    setQuery('');
    setMaxHeat(5);
    setExcluded([]);
  };

  const activeFilters = (maxHeat < 5 ? 1 : 0) + excluded.length;

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">The menu</p>
          <h2 className="mt-1 font-display text-3xl font-bold leading-tight">Turn the table</h2>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <label className="relative w-full min-w-0 flex-1 sm:w-64 sm:flex-none">
            <span className="sr-only">Search menu</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" aria-hidden />
            <input
              className="field pl-9"
              placeholder="Search dishes or allergies"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label="Open filters"
            aria-haspopup="dialog"
            className="inline-flex min-h-12 items-center gap-2 rounded-control border border-line bg-panel/80 px-4 text-sm font-semibold text-bone hover:border-saffron"
          >
            <SlidersHorizontal className="h-4 w-4 text-saffron" aria-hidden />
            Filter
            {activeFilters > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-saffron px-1 text-xs font-bold text-ink">
                {activeFilters}
              </span>
            )}
          </button>
        </div>
      </div>

      {!loading && visible.length > 0 && (
        <div className="glass-panel mt-5 overflow-hidden">
          <div className="flex items-end justify-between gap-3 border-b border-line/60 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ash">On the lazy susan</p>
              <p className="truncate font-display text-lg font-semibold text-bone">
                {focused?.name ?? 'Choose a dish'}
              </p>
            </div>
            <p className="hidden shrink-0 text-xs text-ash sm:block">Drag to turn · tap to lift the cloche</p>
          </div>
          <DishTurntable
            dishes={visible}
            focusedId={focused?.id ?? ''}
            onFocus={setFocusedId}
            onOpen={(id) => {
              const item = visible.find((dish) => dish.id === id) ?? null;
              setFocusedId(id);
              if (item) setDetailItem(item);
            }}
          />
          {focused && (
            <div className="flex flex-wrap items-center gap-3 border-t border-line/60 px-4 py-4 sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-xl font-bold">{focused.name}</p>
                  <span className="font-display text-lg text-saffron">{formatPrice(focused.price)}</span>
                  {focused.isDeal && (
                    <span className="rounded-full bg-saffron px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-ink">
                      Deal
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 max-w-xl text-sm text-ash">{focused.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <SpiceMeter level={focused.spiceLevel} />
                  {focused.allergyInfo.length > 0 && (
                    <span className="text-[11px] font-semibold text-chili">
                      Contains {focused.allergyInfo.join(' · ')}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(focused)}
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-bold text-ink shadow-lift transition-colors hover:bg-chili hover:text-bone"
              >
                <ChefHat className="h-4 w-4" aria-hidden />
                Lift the cloche
              </button>
            </div>
          )}
        </div>
      )}

      <div className="sticky top-14 z-20 -mx-4 mt-5 flex snap-x snap-mandatory gap-2 overflow-x-auto border-y border-line/60 bg-ink/85 px-4 py-2 backdrop-blur-md [scrollbar-width:none]">
        {categories.map((option) => {
          const active = category === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(option)}
              className="relative min-h-12 shrink-0 snap-start rounded-full px-4 text-sm font-semibold"
            >
              {active && (
                <motion.span
                  layoutId="active-category-pill"
                  className="absolute inset-0 rounded-full bg-saffron"
                  transition={reduced ? { duration: 0 } : springs.soft}
                  aria-hidden
                />
              )}
              <span className={cn('relative z-10', active ? 'text-ink' : 'text-ash hover:text-bone')}>
                {option}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rim-card p-4 sm:p-5">
              <Skeleton className="h-32 w-full rounded-card" />
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <Skeleton className="h-8 w-16 rounded-full" />
              </div>
              <div className="mt-4 flex gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="mt-4 h-12 w-28 rounded-xl" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-line p-10 text-center">
          <p className="font-display text-lg">Nothing matches that search</p>
          <p className="mt-1 text-sm text-ash">Try a different dish name, or clear the filter.</p>
          <button
            type="button"
            className="mt-4 min-h-12 px-4 text-sm font-semibold text-saffron"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.div
          layout={!reduced}
          className="mt-6 grid gap-3 sm:grid-cols-2"
          variants={safeVariants(reduced, stagger)}
          initial={reduced ? false : 'hidden'}
          animate="show"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((item) => (
              <motion.div
                key={item.id}
                layout={!reduced}
                variants={safeVariants(reduced, enter)}
                initial={reduced ? false : 'hidden'}
                animate="show"
                exit="exit"
              >
                <MenuItemCard item={item} onOpen={setDetailItem} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        allergies={allergies}
        excluded={excluded}
        maxHeat={maxHeat}
        countFor={countFor}
        onApply={(heat, excludedAllergies) => {
          setMaxHeat(heat);
          setExcluded(excludedAllergies);
        }}
      />

      <DishDetail
        item={detailItem}
        suggestions={visible.filter((dish) => dish.id !== detailItem?.id).slice(0, 2)}
        onClose={() => setDetailItem(null)}
        onPick={(item) => {
          setFocusedId(item.id);
          setDetailItem(item);
        }}
      />
    </section>
  );
}
