import { notFound } from 'next/navigation';
import { Bell, Check, ChefHat, Flame, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { SpiceMeter } from '@/components/ui/SpiceMeter';
import { Skeleton } from '@/components/ui/Skeleton';
import { RewardRing } from '@/components/ui/RewardRing';
import { formatPrice } from '@/lib/ui';

export const metadata = { title: 'Design system · The Pass' };

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-10 w-10 rounded-control border border-line" style={{ background: value }} />
      <div>
        <p className="text-sm font-semibold text-bone">{name}</p>
        <p className="text-micro text-ash tabular">{value}</p>
      </div>
    </div>
  );
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-micro font-bold uppercase tracking-[0.22em] text-saffron">The Pass / Internal</p>
      <h1 className="mt-2 font-display text-h1 font-bold">Design system</h1>
      <p className="mt-3 max-w-2xl text-body text-ash">
        Source of truth for premium UI primitives. Dark, warm, night-kitchen. Reuse tokens and these patterns.
      </p>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="font-display text-h3 font-semibold">Color roles</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Swatch name="Ink / bg" value="#12100F" />
            <Swatch name="Surface" value="#1B1715" />
            <Swatch name="Raised" value="#27201B" />
            <Swatch name="Bone / text" value="#FFF3DF" />
            <Swatch name="Ash / muted" value="#B8AA9C" />
            <Swatch name="Saffron / accent" value="#FFB627" />
            <Swatch name="Chili / heat" value="#FF4D2E" />
            <Swatch name="Ember / warm" value="#FF7A2F" />
            <Swatch name="Mint / success" value="#58C39F" />
            <Swatch name="Brass / detail" value="#D9A441" />
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-h3 font-semibold">Type & numbers</h2>
          <div className="mt-4 space-y-3">
            <p className="font-display text-hero font-bold text-saffron">Hero</p>
            <p className="font-display text-h1 font-bold">Heading one</p>
            <p className="font-display text-h2 font-bold">Heading two</p>
            <p className="font-display text-h3 font-semibold">Heading three</p>
            <p className="text-lead text-ash">Lead body — warm, clear, made for a dim table.</p>
            <p className="text-body text-ash">Body copy uses Manrope for readable UI at arm&apos;s length.</p>
            <p className="text-micro uppercase tracking-[0.18em] text-ash">Micro label / overline</p>
            <p className="font-display text-3xl tabular text-bone">{formatPrice(1284.5)} <span className="text-micro font-body text-ash">tabular price</span></p>
          </div>
        </div>
      </section>

      <section className="mt-6 glass-panel p-6">
        <h2 className="font-display text-h3 font-semibold">Buttons</h2>
        <p className="mt-1 text-sm text-ash">Press = tactile scale. Primary for the one key action. Secondary for support. Ghost for quiet actions. Danger for destructive.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Placing order</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large CTA</Button>
          <Button size="lg"><Sparkles className="h-4 w-4" aria-hidden />Open my table</Button>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <p className="text-micro font-bold uppercase tracking-[0.18em] text-saffron">Card</p>
          <h3 className="mt-2 font-display text-xl font-semibold">Standard card</h3>
          <p className="mt-2 text-sm text-ash">For menu items and content blocks. Uses line border, surface, ticket shadow.</p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-micro font-bold uppercase tracking-[0.18em] text-saffron">Glass panel</p>
          <h3 className="mt-2 font-display text-xl font-semibold">Stage panel</h3>
          <p className="mt-2 text-sm text-ash">For hero/feature moments. Blur + inner highlight. Falls back to solid when transparency reduced.</p>
        </div>
        <div className="rim-card p-5">
          <p className="text-micro font-bold uppercase tracking-[0.18em] text-saffron">Rim card</p>
          <h3 className="mt-2 font-display text-xl font-semibold">Raised rim</h3>
          <p className="mt-2 text-sm text-ash">For selectable items and compact info. Subtle top highlight.</p>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="font-display text-h3 font-semibold">Chips, status, spice</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {['All', 'Deals', 'Mild', 'Fiery'].map((c, i) => (
              <span key={c} className={i === 0 ? 'inline-flex min-h-10 items-center rounded-full bg-saffron px-4 text-sm font-semibold text-ink' : 'inline-flex min-h-10 items-center rounded-full border border-line bg-ink/50 px-4 text-sm font-semibold text-ash'}>{c}</span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex min-h-10 items-center gap-1 rounded-full border border-chili/60 bg-chili/15 px-3 text-sm font-semibold text-chili"><Check className="h-3.5 w-3.5" aria-hidden />Peanut</span>
            <span className="inline-flex min-h-10 items-center rounded-full border border-line bg-ink/50 px-3 text-sm font-semibold text-ash">Dairy</span>
            <span className="inline-flex min-h-10 items-center rounded-full border border-saffron/40 bg-saffron/10 px-3 text-sm font-semibold text-saffron"><Flame className="h-3.5 w-3.5" aria-hidden />Chef&apos;s pick</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <StatusPill status="PENDING" />
            <StatusPill status="CONFIRMED" />
            <StatusPill status="PREPARING" />
            <StatusPill status="READY" />
            <StatusPill status="SERVED" />
            <StatusPill status="CANCELLED" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-6">
            <SpiceMeter level={1} />
            <SpiceMeter level={3} />
            <SpiceMeter level={5} />
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-h3 font-semibold">Inputs & feedback</h2>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold text-ash">Table code</span>
            <input className="field" placeholder="e.g. T-04" />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold text-ash">Note to kitchen</span>
            <input className="field" placeholder="No onions, extra sauce..." />
          </label>
          <div className="mt-5 flex items-center gap-4">
            <RewardRing points={68} />
            <div>
              <p className="font-display text-2xl font-bold tabular text-saffron">680 pts</p>
              <p className="text-sm text-ash">68% to next reward</p>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </section>

      <section className="mt-6 glass-panel p-6">
        <h2 className="font-display text-h3 font-semibold">Motion language</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div className="rim-card p-4"><p className="font-semibold text-bone">Press</p><p className="mt-1 text-ash">Buttons/tiles: quick scale down (0.97), springy return. Confirms touch.</p></div>
          <div className="rim-card p-4"><p className="font-semibold text-bone">Pop</p><p className="mt-1 text-ash">New elements: scale + fade + slight blur clear. Used for cards/sheets/toasts.</p></div>
          <div className="rim-card p-4"><p className="font-semibold text-bone">Glide</p><p className="mt-1 text-ash">Progress/layout changes: smooth spring, no bounce. Used for trackers/totals.</p></div>
          <div className="rim-card p-4"><p className="font-semibold text-bone">Ritual</p><p className="mt-1 text-ash">Rare moments only: welcome, order placed, reward reveal. Slow, theatrical, skippable.</p></div>
        </div>
        <div className="mt-5 rounded-card border border-line bg-ink/40 p-4 text-sm text-ash">
          <p><span className="font-semibold text-bone">Rule:</span> motion explains state change or adds delight at a peak moment. Never block ordering. Always respect reduced motion.</p>
        </div>
      </section>

      <section className="mt-6 glass-panel p-6">
        <h2 className="font-display text-h3 font-semibold">Gradients & details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="ember-glow h-24 rounded-card border border-white/10 p-4"><p className="font-semibold text-ink">Ember glow</p><p className="text-sm text-ink/80">Primary CTA / heat moments</p></div>
          <div className="brass-sheen h-24 rounded-card border border-white/10 p-4"><p className="font-semibold text-ink">Brass sheen</p><p className="text-sm text-ink/80">Premium accents / badges</p></div>
          <div className="steam-vein relative h-24 overflow-hidden rounded-card border border-line bg-raised p-4"><p className="font-semibold text-bone">Steam</p><p className="text-sm text-ash">Atmosphere / overlays</p></div>
        </div>
        <div className="ticket-rule mt-6" />
        <p className="mt-4 flex items-center gap-2 text-sm text-ash"><ChefHat className="h-4 w-4 text-saffron" aria-hidden /> Ticket rule used for receipts and kitchen-pass dividers.</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-ash"><Bell className="h-4 w-4 text-saffron" aria-hidden /> Sound/haptics are opt-in and paired with visual feedback.</p>
      </section>
    </main>
  );
}
