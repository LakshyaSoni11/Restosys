'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Flame, Gamepad2, ScanLine, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { cn, formatPrice } from '@/lib/ui';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';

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
  const router = useRouter();

  const open = () => {
    const value = code.trim();
    if (!value) return;
    playSound('whoosh');
    vibrate(10);
    router.push(`/t/${encodeURIComponent(value)}`);
  };

  return (
    <main>
      <section className="animate-rise">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-20">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-saffron">
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-saffron" aria-hidden />
              Table service, without the wait
            </p>
            <h1 className="font-display text-[clamp(2.75rem,7vw,5rem)] font-bold leading-[0.94] tracking-tight">
              The table
              <br />
              <span className="text-saffron">is the menu.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ash">
              Turn the dishes, lift a cloche, and send the ticket. The kitchen keeps the pass moving while you play for
              points.
            </p>
            <form
              className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                open();
              }}
            >
              <label className="sr-only" htmlFor="table-code">
                Table code
              </label>
              <input
                id="table-code"
                className="field flex-1"
                placeholder="Enter table code, e.g. 7"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <Button type="submit" size="lg" className="group">
                Open my table
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-5 text-sm">
              <Link className="text-ash underline decoration-line underline-offset-4 hover:text-bone" href="/login">
                Sign in
              </Link>
              <Link className="text-ash underline decoration-line underline-offset-4 hover:text-bone" href="/rewards">
                See rewards
              </Link>
            </div>
          </div>

          <div className="glass-panel relative overflow-hidden p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-saffron">The living table</p>
                <h2 className="mt-1 font-display text-2xl font-bold">Three moves to dinner</h2>
              </div>
              <span className="grid h-12 w-12 place-items-center rounded-full border border-saffron/40 bg-saffron/10 text-saffron">
                <Sparkles className="h-5 w-5" aria-hidden />
              </span>
            </div>

            <div className="mt-6 space-y-2">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-center gap-3 rounded-control border border-line/70 bg-ink/45 p-3"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-saffron">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-bone">{step.title}</p>
                      <p className="text-[11px] leading-4 text-ash">{step.body}</p>
                    </div>
                    <span className="ml-auto font-display text-lg text-lineBright" aria-hidden>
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
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-panel/45 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-px px-4 py-10 sm:grid-cols-3 sm:px-6">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="flex gap-4 border-line py-4 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0">
                <span className="font-display text-sm font-bold text-saffron">0{index + 1}</span>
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
          <h2 className="font-display text-2xl font-bold">From the pass</h2>
          <span className="text-xs text-ash">Sample plates · full menu at your table</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURED.map((dish) => (
            <article key={dish.name} className="rim-card p-5">
              <p
                className={cn(
                  'text-[10px] font-black uppercase tracking-[0.16em]',
                  dish.tag === 'Deal' ? 'text-saffron' : 'text-ash',
                )}
              >
                {dish.tag}
              </p>
              <h3 className="mt-3 font-display text-xl font-semibold">{dish.name}</h3>
              <div className="mt-4 flex items-center justify-between">
                <SpiceMeter level={dish.heat} />
                <span className="font-display text-lg">{formatPrice(dish.price)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
