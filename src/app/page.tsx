'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Flame, Gamepad2, ScanLine, Sparkles, UtensilsCrossed } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { cn, formatPrice } from '@/lib/ui';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { springs } from '@/lib/motion';

const STEPS = [
  { icon: ScanLine, title: 'Scan the card', body: 'Your table code opens the menu in one tap.' },
  { icon: UtensilsCrossed, title: 'Turn the table', body: 'Browse every dish in 3D, set your heat, skip allergens.' },
  { icon: Gamepad2, title: 'Play while you wait', body: 'Games turn wait time into points on your bill.' },
];

const FEATURED = [
  { name: 'Classic burger', price: 12.5, heat: 1, tag: 'House favourite' },
  { name: 'Hot wings', price: 9, heat: 4, tag: 'Deal' },
  { name: 'Choco cake', price: 6, heat: 0, tag: 'Dairy' },
];

export default function Home() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const router = useRouter();
  const reduced = useReducedMotion();

  const open = () => {
    const value = code.trim().toUpperCase();
    if (!value) {
      setError('Enter the code on your table card.');
      setShake((n) => n + 1);
      vibrate(18);
      return;
    }
    if (!/^[A-Z0-9-]{1,12}$/.test(value)) {
      setError('Use letters or numbers only, like T-04 or 7.');
      setShake((n) => n + 1);
      vibrate(18);
      return;
    }
    setError('');
    playSound('whoosh');
    vibrate(10);
    router.push(`/t/${encodeURIComponent(value)}`);
  };

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute left-[10%] top-[8%] h-64 w-64 rounded-full bg-saffron/10 blur-3xl" />
          <div className="absolute right-[12%] top-[18%] h-72 w-72 rounded-full bg-chili/10 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-20">
          <motion.div initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={springs.soft}>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1.5 text-micro font-bold uppercase tracking-[0.18em] text-saffron">
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-saffron" aria-hidden />
              Table service, without the wait
            </p>
            <h1 className="max-w-3xl font-display text-hero font-bold tracking-tight text-bone">
              The table
              <br />
              <span className="bg-gradient-to-r from-saffron via-ember to-chili bg-clip-text text-transparent">is the menu.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lead text-ash">
              Turn the dishes, lift a cloche, and send the ticket. The kitchen keeps the pass moving while you play for
              points.
            </p>
            <motion.form
              key={shake}
              className="mt-8 w-full max-w-lg"
              onSubmit={(event) => {
                event.preventDefault();
                open();
              }}
              animate={shake && !reduced ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.32 }}
            >
              <label className="mb-2 block text-micro font-bold uppercase tracking-[0.16em] text-ash" htmlFor="table-code">
                Your table code
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-sm text-saffron/80">#</span>
                  <input
                    id="table-code"
                    className={cn('field h-14 pl-9 font-display text-lg tracking-[0.12em] uppercase placeholder:normal-case placeholder:tracking-normal', error && 'border-chili/70 focus:border-chili')}
                    placeholder="T-04"
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={12}
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value.toUpperCase());
                      if (error) setError('');
                    }}
                  />
                </div>
                <Button type="submit" size="lg" className="group min-w-[12rem]">
                  Open my table
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Button>
              </div>
              <div className="mt-2 min-h-5" aria-live="polite">
                {error ? <p className="text-sm text-chili">{error}</p> : <p className="text-sm text-ash">Find it on the card at your table.</p>}
              </div>
            </motion.form>
            <div className="mt-5 flex flex-wrap gap-5 text-sm">
              <Link className="text-ash underline decoration-line underline-offset-4 hover:text-bone" href="/login">
                Sign in
              </Link>
              <Link className="text-ash underline decoration-line underline-offset-4 hover:text-bone" href="/rewards">
                See rewards
              </Link>
              <Link className="text-ash underline decoration-line underline-offset-4 hover:text-bone" href="/games/start">
                Play a game
              </Link>
            </div>
          </motion.div>

          <motion.div initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...springs.soft, delay: 0.08 }} className="glass-panel relative overflow-hidden p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-saffron/10 blur-2xl" aria-hidden />
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-micro font-bold uppercase tracking-[0.2em] text-saffron">The living table</p>
                <h2 className="mt-1 font-display text-h3 font-bold">Three moves to dinner</h2>
              </div>
              <span className="grid h-12 w-12 place-items-center rounded-full border border-saffron/40 bg-saffron/10 text-saffron shadow-lift">
                <Sparkles className="h-5 w-5" aria-hidden />
              </span>
            </div>

            <div className="mt-6 space-y-2">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex items-center gap-3 rounded-control border border-line/70 bg-ink/45 p-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-saffron">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-bone">{step.title}</p>
                      <p className="text-[11px] leading-4 text-ash">{step.body}</p>
                    </div>
                    <span className="ml-auto font-display text-lg text-lineBright tabular" aria-hidden>
                      0{index + 1}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-control border border-line/70 bg-ink/45 p-4">
              <div>
                <p className="text-xs font-semibold text-ash">Heat follows you</p>
                <p className="mt-1 font-display text-lg text-bone">Set once. Filtered everywhere.</p>
              </div>
              <span className="rounded-full bg-chili/15 p-2 text-chili">
                <Flame className="h-5 w-5" aria-hidden />
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-panel/45 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-px px-4 py-10 sm:grid-cols-3 sm:px-6">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="flex gap-4 border-line py-4 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0">
                <span className="font-display text-sm font-bold text-saffron tabular">0{index + 1}</span>
                <div>
                  <Icon className="mb-2 h-5 w-5 text-bone" aria-hidden />
                  <h2 className="font-display text-lg font-semibold">{step.title}</h2>
                  <p className="mt-1 max-w-xs text-sm leading-relaxed text-ash">{step.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-micro font-bold uppercase tracking-[0.18em] text-saffron">From the pass</p>
            <h2 className="mt-1 font-display text-h2 font-bold">Made to order.</h2>
          </div>
          <span className="text-xs text-ash">Sample plates · full menu at your table</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURED.map((dish) => (
            <article key={dish.name} className="rim-card group p-5 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mb-4 flex h-28 items-end justify-between rounded-control border border-line/70 bg-[radial-gradient(circle_at_35%_30%,rgba(255,182,39,0.22),transparent_45%),linear-gradient(180deg,rgba(255,243,223,0.04),rgba(18,16,15,0))] p-4">
                <div className="h-16 w-16 rounded-full border border-brass/30 bg-[radial-gradient(circle_at_35%_35%,#F7E8C8,#D9A441_60%,#7A4D1A)] shadow-e2" aria-hidden />
                <span className={cn('text-[10px] font-black uppercase tracking-[0.16em]', dish.tag === 'Deal' ? 'text-saffron' : 'text-ash')}>{dish.tag}</span>
              </div>
              <h3 className="font-display text-xl font-semibold">{dish.name}</h3>
              <div className="mt-4 flex items-center justify-between">
                <SpiceMeter level={dish.heat} />
                <span className="font-display text-lg tabular">{formatPrice(dish.price)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
