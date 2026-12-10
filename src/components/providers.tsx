'use client';

import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { loadMe } from '@/store/slices/authSlice';
import { getSocket } from '@/lib/socket';
import { ToastHost } from '@/components/ui/ToastHost';
import { ConnectionBanner } from '@/components/ui/ConnectionBanner';

function Bootstrap() {
  useEffect(() => {
    void store.dispatch(loadMe());
    getSocket();
  }, []);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <Bootstrap />
      <ConnectionBanner />
      {children}
      <ToastHost />
    </Provider>
  );
}
