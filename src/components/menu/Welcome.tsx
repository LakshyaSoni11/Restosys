'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Flame, Gamepad2, ShieldCheck, Sparkles, Utensils } from 'lucide-react';
import { springs } from '@/lib/motion';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { ALLERGENS, DEFAULT_TASTE, readTasteProfile, saveTasteProfile, type TasteProfile } from '@/lib/taste-profile';
import { cn, spiceLabel } from '@/lib/ui';

const PROMISES = [
  { icon: Utensils, label: 'Turn the table', detail: 'Browse every dish in 3D' },
  { icon: Sparkles, label: 'Lift a cloche', detail: 'Details before you order' },
  { icon: ShieldCheck, label: 'Set your heat', detail: 'Allergies stay filtered' },
];

export function Welcome({
  tableId,
  restaurantName = 'The Pass',
  onStart,
}: {
  tableId: string;
  restaurantName?: string;
  onStart: () => void;
}) {
  const reduced = useReducedMotion();
  const [taste, setTaste] = useState<TasteProfile>(DEFAULT_TASTE);

  useEffect(() => {
    setTaste(readTasteProfile());
  }, []);

  const toggleAllergy = (allergy: string) => {
    setTaste((current) => ({
      ...current,
      allergies: current.allergies.includes(allergy)
        ? current.allergies.filter((value) => value !== allergy)
        : [...current.allergies, allergy],
    }));
    vibrate(8);
  };

  const start = () => {
    saveTasteProfile(taste);
    playSound('whoosh');
    vibrate([12, 40, 18]);
    onStart();
  };

  const heatGlow = 0.08 + (taste.heat / 5) * 0.28;

  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden px-4 pb-20 pt-10 sm:px-6 lg:pt-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute left-1/2 top-[18%] h-72 w-72 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-300" style={{ background: `rgba(255, ${120 - taste.heat * 12}, 46, ${heatGlow})` }} />
        <div className="absolute bottom-[15%] right-[10%] h-56 w-56 rounded-full bg-saffron/10 blur-3xl" />
      </div>
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springs.ritual}
          className="relative"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-px w-8 bg-saffron" aria-hidden />
              <p className="text-micro font-bold uppercase tracking-[0.28em] text-saffron">{restaurantName}</p>
            </div>
            <button type="button" onClick={start} className="text-sm font-semibold text-ash underline decoration-line underline-offset-4 hover:text-bone">
              Skip intro
            </button>
          </div>

          <div className="relative mt-5 w-full max-w-2xl">
            <motion.span
              className="pointer-events-none absolute -left-4 -top-10 h-40 w-40 rounded-full blur-3xl"
              aria-hidden
              animate={{ backgroundColor: `rgba(255,182,39,${0.08 + taste.heat * 0.03})`, scale: 1 + taste.heat * 0.03 }}
              transition={springs.soft}
            />
            <p className="relative font-display text-[clamp(1.5rem,4vw,2.25rem)] font-semibold leading-none text-ash">
              Welcome to
            </p>
            <h1 className="relative mt-1 font-display text-[clamp(4.5rem,16vw,9rem)] font-black leading-[0.82] tracking-[-0.06em]">
              <span className="bg-gradient-to-br from-cream via-saffron to-chili bg-clip-text text-transparent drop-shadow-[0_22px_30px_rgba(0,0,0,0.55)]">
                Table
              </span>
              <span className="ml-2 inline-block rounded-2xl border border-saffron/30 bg-ink/40 px-3 align-top font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.1] text-saffron backdrop-blur">
                {tableId}
              </span>
            </h1>
            <p className="relative mt-5 max-w-lg text-sm leading-6 text-ash sm:text-base">
              The table is yours. Turn the dishes, dial in your heat, and we will keep the pass moving while you play.
            </p>
          </div>

          <div className="mt-8 grid gap-2 sm:grid-cols-3">
            {PROMISES.map((promise, index) => {
              const Icon = promise.icon;
              return (
                <motion.div
                  key={promise.label}
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...springs.soft, delay: 0.12 + index * 0.08 }}
                  className="rounded-control border border-line/70 bg-panel/45 p-3 backdrop-blur-md"
                >
                  <Icon className="h-4 w-4 text-saffron" aria-hidden />
                  <p className="mt-2 text-xs font-bold text-bone">{promise.label}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-ash">{promise.detail}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...springs.ritual, delay: 0.08 }}
          className="glass-panel relative overflow-hidden p-5 sm:p-6"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 steam-vein opacity-70" aria-hidden />
          <div className="relative flex items-center justify-between gap-3">
            <div>
              <p className="text-micro font-bold uppercase tracking-[0.2em] text-saffron">Two taps to table</p>
              <h2 className="mt-1 font-display text-h3 font-bold">Set your profile</h2>
            </div>
            <motion.span
              className="grid h-11 w-11 place-items-center rounded-full border border-saffron/40 bg-saffron/10 text-saffron"
              animate={reduced ? undefined : { boxShadow: `0 0 ${12 + taste.heat * 6}px rgba(255,77,46,${0.12 + taste.heat * 0.06})` }}
            >
              <Flame className="h-5 w-5" aria-hidden />
            </motion.span>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label htmlFor="heat" className="text-xs font-semibold text-ash">
                Heat tolerance
              </label>
              <span className="font-display text-sm font-bold text-saffron tabular">
                {taste.heat} · {spiceLabel(taste.heat)}
              </span>
            </div>
            <input
              id="heat"
              type="range"
              min={0}
              max={5}
              step={1}
              value={taste.heat}
              onChange={(event) => {
                setTaste((current) => ({ ...current, heat: Number(event.target.value) }));
                vibrate(6);
              }}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-saffron"
              style={{ background: `linear-gradient(90deg, #58C39F 0%, #FFB627 45%, #FF4D2E ${(taste.heat / 5) * 100}%, rgba(59,48,40,0.9) ${(taste.heat / 5) * 100}%)` }}
            />
            <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wide text-ash">
              <span>Mild</span>
              <span>Inferno</span>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-ash">Skip these allergens</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ALLERGENS.map((allergy) => {
                const active = taste.allergies.includes(allergy);
                return (
                  <button
                    key={allergy}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAllergy(allergy)}
                    className={cn(
                      'inline-flex min-h-10 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-all duration-200',
                      active
                        ? 'border-chili/60 bg-chili/15 text-chili shadow-[0_0_0_1px_rgba(255,77,46,0.2)]'
                        : 'border-line bg-ink/50 text-ash hover:border-ash hover:text-bone',
                    )}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden />}
                    {allergy}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={start}
            className={cn(
              'mt-7 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-saffron px-6 text-base font-bold text-ink shadow-lift transition-all duration-200 hover:bg-chili hover:text-bone',
              !reduced && 'animate-glow',
            )}
          >
            Open my table
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>

          <Link
            href="/games/start"
            className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-ink/50 px-5 text-sm font-semibold text-ash transition-colors hover:border-saffron hover:text-saffron"
          >
            <Gamepad2 className="h-4 w-4" aria-hidden />
            Play while you wait
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
