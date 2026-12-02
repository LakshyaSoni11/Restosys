import { cn } from '@/lib/ui';
import type { OrderStatus } from '@/types';
import type { SceneMode } from './LivingTableScene';

const STATUS_COPY: Record<string, string> = {
  PENDING: 'Ticket in the queue',
  CONFIRMED: 'Accepted by the pass',
  PREPARING: 'Cooking over the flame',
  READY: 'Ready at your table',
  SERVED: 'Served. Enjoy.',
  CANCELLED: 'Ticket cancelled',
};

export function SceneFallback({
  mode,
  orderStatus = null,
  spiceLevel = 2,
  tableNumber,
  className,
}: {
  mode: SceneMode;
  orderStatus?: OrderStatus | null;
  spiceLevel?: number;
  tableNumber?: string | null;
  className?: string;
}) {
  const plates = Array.from({ length: mode === 'menu' ? 6 : 3 }, (_, index) => index);
  const copy =
    mode === 'games'
      ? 'Arcade corner'
      : mode === 'rewards'
        ? 'Reward chest'
        : mode === 'tracking' && orderStatus
          ? STATUS_COPY[orderStatus]
          : 'Your table is set';

  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)} aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(255,182,39,0.2),transparent_48%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.7),transparent_70%)]" />
      <div className="absolute inset-x-[8%] top-[42%] h-[34%] rounded-[50%] border border-brass/25 bg-[radial-gradient(ellipse_at_50%_35%,#3A2B20,#1A1410_68%)] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]" />
      <div className="absolute inset-x-[12%] top-[41%] h-px bg-gradient-to-r from-transparent via-brass/45 to-transparent" />
      {mode === 'tracking' && orderStatus !== 'PENDING' ? (
        <div className="absolute left-1/2 top-[44%] h-28 w-28 -translate-x-1/2">
          <div
            className={cn(
              'absolute inset-0 rounded-full border-2',
              orderStatus === 'READY' || orderStatus === 'SERVED'
                ? 'border-mint/70 bg-mint/10 shadow-[0_0_50px_rgba(88,195,159,0.25)]'
                : 'border-saffron/60 bg-saffron/10 shadow-[0_0_50px_rgba(255,182,39,0.22)]',
            )}
          />
          <div className="absolute inset-x-6 bottom-6 h-7 rounded-t-full border border-bone/25 bg-bone/10" />
        </div>
      ) : (
        plates.map((plate) => {
          const angle = (plate / plates.length) * Math.PI * 2;
          const x = 50 + Math.cos(angle) * (mode === 'menu' ? 25 : 18);
          const y = 52 + Math.sin(angle) * (mode === 'menu' ? 11 : 8);
          return (
            <span
              key={plate}
              className="absolute h-8 w-16 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-bone/20 bg-[radial-gradient(ellipse_at_50%_35%,#F7E8C8,#B99B72_70%)] shadow-[0_8px_18px_rgba(0,0,0,0.45)] sm:h-10 sm:w-20"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className="absolute inset-[22%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#FF7A2F,#B53422_72%)] opacity-80" />
            </span>
          );
        })
      )}
      <span className="absolute left-1/2 top-[30%] h-3 w-3 -translate-x-1/2 rounded-full bg-saffron shadow-[0_0_30px_10px_rgba(255,182,39,0.35)]" />
      <div className="absolute inset-x-0 top-[62%] text-center">
        <p className="font-display text-xs uppercase tracking-[0.28em] text-saffron/80">{copy}</p>
        {tableNumber && <p className="mt-1 text-[11px] text-ash">Table {tableNumber}</p>}
        {spiceLevel >= 4 && <p className="mt-1 text-[10px] text-chili">Heat haze active</p>}
      </div>
    </div>
  );
}
