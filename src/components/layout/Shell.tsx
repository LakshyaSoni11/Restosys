'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChefHat, ClipboardList, Gamepad2, Gift, Utensils } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/ui';
import { springs } from '@/lib/motion';
import { LivingTableStage } from '@/components/table/LivingTableStage';
import { RewardRing } from '@/components/ui/RewardRing';

const LINKS = [
  { href: '/', label: 'Menu', icon: Utensils, matches: (path: string) => path === '/' || path.startsWith('/t/') },
  { href: '/games/start', label: 'Play', icon: Gamepad2, matches: (path: string) => path.startsWith('/games') },
  { href: '/rewards', label: 'Rewards', icon: Gift, matches: (path: string) => path.startsWith('/rewards') },
  { href: '/staff/orders', label: 'Orders', icon: ClipboardList, matches: (path: string) => path.startsWith('/staff') },
  { href: '/chef', label: 'Kitchen', icon: ChefHat, matches: (path: string) => path.startsWith('/chef') || path.startsWith('/waiter') },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const cartCount = useAppSelector((state) => state.order.cart.length);
  const points = useAppSelector((state) => state.reward.points);

  return (
    <div className="relative min-h-[100dvh] pb-28">
      <LivingTableStage />

      <header className="sticky top-0 z-rail border-b border-line/70 bg-ink/80 backdrop-blur-xl">
        <div className="relative z-content mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-saffron font-display text-lg font-bold text-ink shadow-lift">
              P
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">The Pass</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/rewards"
              aria-label={`Rewards, ${points} points`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line/80 bg-panel/70 px-2 pr-3 text-xs font-bold text-saffron backdrop-blur-md transition-colors hover:border-saffron"
            >
              <RewardRing points={points} size={30} />
              <span className="hidden sm:inline">Points</span>
            </Link>
            <span className="rounded-full border border-saffron/40 bg-saffron/10 px-3 py-1.5 text-xs font-bold text-saffron">
              {cartCount} in cart
            </span>
          </div>
        </div>
      </header>

      <div className="relative z-content">{children}</div>

      <footer className="relative z-content mx-auto mt-16 max-w-6xl px-4 text-center text-xs text-ash">
        The Pass · Table service, without the wait
      </footer>

      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-panel/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {LINKS.map((link) => {
            const Icon = link.icon;
            const active = link.matches(pathname);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors',
                    active ? 'text-bone' : 'text-ash hover:text-bone',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="bottom-nav-pill"
                      className="absolute inset-1 rounded-2xl border border-saffron/40 bg-saffron/10"
                      transition={springs.soft}
                    />
                  )}
                  <span
                    id={link.href === '/' ? 'cart-target' : undefined}
                    className="relative grid h-8 w-8 place-items-center"
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                    {link.href === '/' && cartCount > 0 && (
                      <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-chili px-1 text-[10px] font-black text-bone">
                        {cartCount}
                      </span>
                    )}
                  </span>
                  <span className="relative">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
