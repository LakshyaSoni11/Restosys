'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { getSocket } from '@/lib/socket';

export function ConnectionBanner() {
  const [offline, setOffline] = useState(false);
  const [socketDown, setSocketDown] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => setSocketDown(false);
    const onDisconnect = () => setSocketDown(true);
    setSocketDown(!socket.connected);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  if (!offline && !socketDown) return null;
  return (
    <div className="fixed inset-x-0 top-14 z-rail mx-auto max-w-md px-4" role="status" aria-live="polite">
      <div className="flex items-center gap-2 rounded-full border border-chili/40 bg-ink/90 px-4 py-2 text-sm text-bone shadow-ticket backdrop-blur">
        <WifiOff className="h-4 w-4 text-chili" aria-hidden />
        <span>{offline ? 'You are offline. We will retry when connection returns.' : 'Reconnecting to live updates…'}</span>
      </div>
    </div>
  );
}
