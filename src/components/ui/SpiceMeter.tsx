'use client';

import { useId } from 'react';
import { Flame } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, spiceLabel } from '@/lib/ui';
import { springs } from '@/lib/motion';

export function SpiceMeter({ level, compact = false }: { level: number; compact?: boolean }) {
  const reduced = useReducedMotion();
  const gradientId = useId().replace(/:/g, '');
  const heat = Math.max(0, Math.min(5, Math.round(level)));

  return (
    <span className="inline-flex items-center gap-1.5" title={`Heat: ${spiceLabel(heat)}`}>
      {!compact && <span className="text-xs text-ash">{spiceLabel(heat)}</span>}
      <span className="flex gap-0.5" aria-label={`Heat level ${heat} of 5`}>
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFB627" />
              <stop offset="55%" stopColor="#FF4D2E" />
              <stop offset="100%" stopColor="#FFF4E0" />
            </linearGradient>
          </defs>
        </svg>
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, heat - index));
          return (
            <span key={index} className="relative block h-3 w-3 shrink-0" aria-hidden>
              <Flame className="absolute inset-0 h-3 w-3 text-line" strokeWidth={2} />
              <motion.span
                className="absolute inset-y-0 left-0 overflow-hidden"
                initial={reduced ? false : { width: 0 }}
                animate={{ width: `${fill * 100}%` }}
                transition={reduced ? { duration: 0 } : springs.soft}
              >
                <Flame
                  className="h-3 w-3 text-chili"
                  style={{ fill: `url(#${gradientId})`, stroke: '#FF4D2E' }}
                  strokeWidth={2}
                />
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
