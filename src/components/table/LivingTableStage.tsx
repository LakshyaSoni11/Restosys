'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Feather, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/ui';
import { isSoundEnabled, playSound, setSoundEnabled } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { readTasteProfile } from '@/lib/taste-profile';
import { SceneFallback } from '@/components/three/SceneFallback';
import type { SceneMode } from '@/components/three/LivingTableScene';

const LivingTableScene = dynamic(() => import('@/components/three/LivingTableScene'), {
  ssr: false,
  loading: () => null,
});

const LITE_KEY = 'the-pass:lite';

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

function customerMode(pathname: string, hasOrder: boolean): SceneMode {
  if (pathname.startsWith('/games')) return 'games';
  if (pathname.startsWith('/rewards')) return 'rewards';
  if (pathname.startsWith('/t/')) return hasOrder ? 'tracking' : 'menu';
  return 'welcome';
}

function tableNumberFrom(pathname: string): string | null {
  const match = pathname.match(/^\/t\/([^/]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function LivingTableStage() {
  const pathname = usePathname();
  const menuItems = useAppSelector((state) => state.menu.items);
  const activeOrder = useAppSelector((state) => state.order.activeOrder);
  const lastGain = useAppSelector((state) => state.reward.lastGain);
  const [webgl, setWebgl] = useState(false);
  const [lite, setLite] = useState(false);
  const [sound, setSound] = useState(false);
  const [taste, setTaste] = useState({ heat: 2, allergies: [] as string[] });

  const visible =
    pathname === '/' ||
    pathname.startsWith('/t/') ||
    pathname.startsWith('/games') ||
    pathname.startsWith('/rewards');

  useEffect(() => {
    setWebgl(hasWebGL());
    try {
      setLite(window.localStorage.getItem(LITE_KEY) === 'on');
    } catch {
      setLite(false);
    }
    setSound(isSoundEnabled());
    setTaste(readTasteProfile());
    const syncTaste = () => setTaste(readTasteProfile());
    window.addEventListener('the-pass:taste', syncTaste);
    return () => window.removeEventListener('the-pass:taste', syncTaste);
  }, []);

  const mode = customerMode(pathname, Boolean(activeOrder));
  const tableNumber = tableNumberFrom(pathname);
  const dishes = useMemo(() => menuItems.filter((item) => item.available), [menuItems]);
  const useStatic = lite || !webgl;

  const toggleLite = () => {
    const next = !lite;
    setLite(next);
    try {
      window.localStorage.setItem(LITE_KEY, next ? 'on' : 'off');
    } catch {
      return;
    }
    playSound('whoosh');
    vibrate(12);
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundEnabled(next);
    if (next) playSound('pop');
    vibrate(12);
  };

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-scene overflow-hidden">
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-700',
          mode === 'menu' ? 'opacity-70' : 'opacity-95',
        )}
      >
        {useStatic ? (
          <SceneFallback
            mode={mode}
            orderStatus={activeOrder?.status ?? null}
            spiceLevel={taste.heat}
            tableNumber={tableNumber}
          />
        ) : (
          <LivingTableScene
            mode={mode}
            dishes={dishes}
            orderStatus={activeOrder?.status ?? null}
            spiceLevel={taste.heat}
            rewardEvent={lastGain ?? 0}
            quality={mode === 'tracking' ? 'medium' : 'high'}
          />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/10 via-transparent to-ink/90" />
      <div className="pointer-events-auto absolute right-3 top-[4.25rem] flex items-center gap-2">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={sound ? 'Mute sound effects' : 'Enable sound effects'}
          className="grid h-10 w-10 place-items-center rounded-full border border-line/80 bg-panel/75 text-ash shadow-ticket backdrop-blur-md transition-colors hover:border-saffron hover:text-saffron"
        >
          {sound ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleLite}
          aria-pressed={lite}
          aria-label={lite ? 'Enable full 3D scene' : 'Use lite scene'}
          className={cn(
            'inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold shadow-ticket backdrop-blur-md transition-colors',
            lite
              ? 'border-mint/50 bg-mint/15 text-mint'
              : 'border-line/80 bg-panel/75 text-ash hover:border-saffron hover:text-saffron',
          )}
        >
          {lite ? <Feather className="h-3.5 w-3.5" aria-hidden /> : <Sparkles className="h-3.5 w-3.5" aria-hidden />}
          {lite ? 'Lite' : '3D'}
        </button>
      </div>
    </div>
  );
}
