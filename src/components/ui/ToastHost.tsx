'use client';

import { useEffect } from 'react';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismissToast } from '@/store/slices/uiSlice';

const ICONS = {
  success: CheckCircle2,
  error: CircleAlert,
  info: Info,
};

const TONES = {
  success: 'border-mint/50 text-mint',
  error: 'border-chili/50 text-chili',
  info: 'border-saffron/50 text-saffron',
};

export function ToastHost() {
  const toasts = useAppSelector((state) => state.ui.toasts);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dispatch(dismissToast(toast.id)), 4200),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [toasts, dispatch]);

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2 sm:left-auto sm:right-6 sm:w-80">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone];
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex gap-3 rounded-lg border bg-panel/95 p-3 shadow-ticket backdrop-blur ${TONES[toast.tone]}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-bone">{toast.title}</p>
              {toast.detail && <p className="mt-0.5 text-xs text-ash">{toast.detail}</p>}
            </div>
            <button
              className="text-ash hover:text-bone"
              aria-label="Dismiss notification"
              onClick={() => dispatch(dismissToast(toast.id))}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
