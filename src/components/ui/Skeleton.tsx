import { cn } from '@/lib/ui';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-lg bg-line/50', className)} aria-hidden>
      <div className="absolute inset-0 animate-sweep bg-gradient-to-r from-transparent via-bone/10 to-transparent" />
    </div>
  );
}
