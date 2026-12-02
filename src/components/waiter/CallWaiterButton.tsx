'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BellRing } from 'lucide-react';
import { post } from '@/lib/api';
import { springs } from '@/lib/motion';
import { cn } from '@/lib/ui';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/slices/uiSlice';

export function CallWaiterButton({ tableId, inline = false }: { tableId: string; inline?: boolean }) {
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const timerRef = useRef<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const call = async () => {
    setBusy(true);
    try {
      await post('/call-waiter', { tableId, message: 'A guest needs assistance' });
      setSent(true);
      playSound('bell');
      vibrate([10, 30, 10]);
      dispatch(pushToast({ tone: 'success', title: 'Waiter is on the way', detail: 'Someone will be with you shortly.' }));
      timerRef.current = window.setTimeout(() => setSent(false), 20000);
    } catch {
      vibrate(24);
      dispatch(pushToast({ tone: 'error', title: 'Could not call a waiter', detail: 'Try again or flag a staff member.' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn(inline ? 'relative' : 'fixed bottom-24 right-4 z-40 sm:right-6')}>
      <motion.button
        type="button"
        onClick={() => void call()}
        disabled={busy || sent}
        aria-label={sent ? 'Waiter is on the way' : 'Call a waiter'}
        whileTap={reduced || busy || sent ? undefined : { scale: 0.94 }}
        whileHover={reduced || busy || sent ? undefined : { scale: 1.03 }}
        transition={springs.press}
        className={`relative inline-flex min-h-12 items-center gap-2 rounded-full border px-5 text-sm font-semibold shadow-ticket transition-colors disabled:cursor-not-allowed disabled:opacity-90 ${
          sent
            ? 'border-mint/60 bg-mint/15 text-mint'
            : 'border-saffron/60 bg-panel text-bone hover:border-saffron hover:text-saffron'
        }`}
      >
        {!reduced && (
          <span
            className={`pointer-events-none absolute inset-0 rounded-full border ${
              sent ? 'border-mint/50 animate-glow' : 'border-saffron/50 animate-glow'
            }`}
            aria-hidden
          />
        )}
        <BellRing className="h-4 w-4" aria-hidden />
        {busy ? 'Calling…' : sent ? 'Waiter is on the way' : 'Call a waiter'}
      </motion.button>
    </div>
  );
}
