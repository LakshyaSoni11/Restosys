'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, RotateCcw, X } from 'lucide-react';
import { cn, spiceLabel } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { allergyBadge } from './MenuItemCard';

export interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  allergies: string[];
  excluded: string[];
  maxHeat: number;
  countFor: (heat: number, excluded: string[]) => number;
  onApply: (heat: number, excluded: string[]) => void;
}

export function FilterSheet({
  open,
  onClose,
  allergies,
  excluded,
  maxHeat,
  countFor,
  onApply,
}: FilterSheetProps) {
  const reduced = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [heat, setHeat] = useState(maxHeat);
  const [draftExcluded, setDraftExcluded] = useState<string[]>(excluded);

  useEffect(() => {
    if (!open) return;
    setHeat(maxHeat);
    setDraftExcluded(excluded);
    sheetRef.current?.focus();
  }, [open, maxHeat, excluded]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const setFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setHeat(Math.round(ratio * 5));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event.clientX);
  };

  const toggle = (allergy: string) => {
    setDraftExcluded((current) =>
      current.includes(allergy) ? current.filter((value) => value !== allergy) : [...current, allergy],
    );
  };

  const reset = () => {
    setHeat(5);
    setDraftExcluded([]);
    onApply(5, []);
  };

  const shake = heat === 5 && !reduced;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <motion.button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 h-full w-full cursor-default bg-ink/80"
            onClick={onClose}
          />
          <motion.div
            ref={sheetRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-title"
            className="glass relative w-full max-w-lg rounded-b-none p-5 pb-8 outline-none sm:p-6"
            initial={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={reduced ? { duration: 0 } : springs.soft}
          >
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-t-card bg-chili"
              animate={{ opacity: heat * 0.035 }}
              transition={{ duration: reduced ? 0 : 0.4 }}
              aria-hidden
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="filter-title" className="font-display text-2xl font-bold">
                    Tune your plate
                  </h2>
                  <p className="mt-1 text-xs text-ash">Maximum heat and allergies to skip.</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close filters"
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line text-ash hover:text-bone"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-ink/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">Max heat</span>
                  <SpiceMeter level={heat} compact />
                </div>
                <div
                  ref={trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Maximum heat level"
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={heat}
                  aria-valuetext={spiceLabel(heat)}
                  className="relative mt-3 flex h-12 cursor-pointer touch-none items-center"
                  onPointerDown={onPointerDown}
                  onPointerMove={(event) => {
                    if (dragging.current) setFromPointer(event.clientX);
                  }}
                  onPointerUp={() => {
                    dragging.current = false;
                  }}
                  onPointerCancel={() => {
                    dragging.current = false;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      setHeat((value) => Math.min(5, value + 1));
                    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                      event.preventDefault();
                      setHeat((value) => Math.max(0, value - 1));
                    } else if (event.key === 'Home') {
                      event.preventDefault();
                      setHeat(0);
                    } else if (event.key === 'End') {
                      event.preventDefault();
                      setHeat(5);
                    }
                  }}
                >
                  <span className="absolute inset-x-0 h-2 rounded-full bg-line" aria-hidden />
                  <motion.span
                    className="absolute left-0 h-2 rounded-full bg-gradient-to-r from-saffron via-chili to-chili"
                    animate={{ width: `${heat * 20}%` }}
                    transition={reduced ? { duration: 0 } : springs.soft}
                    aria-hidden
                  />
                  {Array.from({ length: 6 }, (_, index) => (
                    <span
                      key={index}
                      className="absolute h-3 w-px bg-line"
                      style={{ left: `${index * 20}%` }}
                      aria-hidden
                    />
                  ))}
                  <motion.div
                    className="pointer-events-none absolute -translate-x-1/2"
                    animate={{ left: `${heat * 20}%` }}
                    transition={reduced ? { duration: 0 } : springs.soft}
                    aria-hidden
                  >
                    <motion.span
                      className="flex h-12 w-12 items-center justify-center rounded-full shadow-lift"
                      animate={{
                        scale: 1 + heat * 0.06,
                        backgroundColor: heat >= 4 ? '#FF4D2E' : '#FFB627',
                        x: shake ? [0, -3, 3, -2, 2, 0] : 0,
                      }}
                      transition={
                        shake
                          ? {
                              x: { duration: 0.42, repeat: Infinity, repeatType: 'loop' },
                              scale: springs.soft,
                              backgroundColor: { duration: 0.3 },
                            }
                          : springs.soft
                      }
                    >
                      <Flame className="h-6 w-6 text-ink" fill="currentColor" aria-hidden />
                    </motion.span>
                  </motion.div>
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-ash" aria-hidden>
                  <span>Mild</span>
                  <span>Inferno</span>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-sm font-semibold">Skip allergies</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {allergies.length === 0 && <p className="text-xs text-ash">No allergy info on the menu.</p>}
                  {allergies.map((allergy) => {
                    const badge = allergyBadge(allergy);
                    const on = draftExcluded.includes(allergy);
                    return (
                      <button
                        key={allergy}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${on ? 'Include' : 'Exclude'} ${allergy}`}
                        onClick={() => toggle(allergy)}
                        className={cn(
                          'inline-flex min-h-12 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors',
                          on
                            ? 'border-chili bg-chili/20 text-chili'
                            : 'border-line bg-ink/60 text-ash hover:border-ash hover:text-bone',
                        )}
                      >
                        <span aria-hidden>{badge.icon}</span>
                        {badge.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-5 text-sm text-ash" aria-live="polite">
                <span className="font-display text-lg font-bold text-bone">
                  {countFor(heat, draftExcluded)}
                </span>{' '}
                dishes match
              </p>

              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-ash hover:text-bone"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply(heat, draftExcluded);
                    onClose();
                  }}
                  className="min-h-12 flex-[2] rounded-xl bg-saffron px-4 text-sm font-bold text-ink"
                >
                  Apply filters
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
