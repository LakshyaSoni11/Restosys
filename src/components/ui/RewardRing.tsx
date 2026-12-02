import { cn } from '@/lib/ui';

const CIRCUMFERENCE = 2 * Math.PI * 26;

export function RewardRing({
  points,
  size = 56,
  className,
}: {
  points: number;
  size?: number;
  className?: string;
}) {
  const progress = points % 100;
  return (
    <span
      className={cn('relative grid place-items-center', className)}
      style={{ height: size, width: size }}
      aria-label={`${points} points, ${progress} of 100 to the next badge`}
      role="img"
    >
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,243,223,0.1)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke="#FFB627"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress / 100)}
        />
      </svg>
      <span className="text-[10px] font-black tabular-nums text-saffron">{points}</span>
    </span>
  );
}
