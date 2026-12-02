import { cn } from '@/lib/ui';
import { STATUS_LABEL } from '@/lib/ui';

const TONE: Record<string, string> = {
  PENDING: 'border-ash/40 text-ash',
  CONFIRMED: 'border-saffron/50 text-saffron',
  PREPARING: 'border-saffron/60 text-saffron',
  READY: 'border-mint/50 text-mint',
  SERVED: 'border-mint/50 text-mint',
  CANCELLED: 'border-chili/50 text-chili',
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        TONE[status] ?? 'border-line text-ash',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
