'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { Socket } from 'socket.io-client';
import { Gift, Sparkles, Ticket } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { useSocketEvent } from '@/lib/hooks';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchRewards, applyRewardUpdate, clearLastGain } from '@/store/slices/rewardSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Skeleton } from '@/components/ui/Skeleton';
import { RewardRing } from '@/components/ui/RewardRing';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import type { Reward } from '@/types';

const RewardBurst = dynamic(() => import('@/components/three/RewardBurst'), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-40 rounded-full" />,
});

export default function RewardsPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { points, rewards, lastGain, loading } = useAppSelector((state) => state.reward);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    setSocket(getSocket());
  }, []);

  useEffect(() => {
    if (user) void dispatch(fetchRewards(user.id));
  }, [dispatch, user]);

  useEffect(() => {
    if (!lastGain) return;
    const timer = window.setTimeout(() => dispatch(clearLastGain()), 2800);
    return () => window.clearTimeout(timer);
  }, [lastGain, dispatch]);

  useSocketEvent<{ newPoints: number; totalPoints: number; newReward?: Reward }>(
    'reward:updated',
    (payload) => {
      dispatch(applyRewardUpdate(payload));
      playSound('coin');
      vibrate([10, 30, 10]);
      dispatch(
        pushToast({
          tone: 'success',
          title: `+${payload.newPoints} points`,
          detail: 'Added to your balance.',
        }),
      );
    },
    socket,
  );

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-4 pt-20 text-center">
        <Gift className="mx-auto h-8 w-8 text-saffron" aria-hidden />
        <h1 className="mt-4 font-display text-3xl font-bold">Your rewards live here</h1>
        <p className="mt-2 text-sm text-ash">Sign in to keep the points from every game and order.</p>
        <Link className="mt-6 inline-block rounded-lg bg-saffron px-5 py-3 font-semibold text-ink" href="/login">
          Sign in
        </Link>
      </main>
    );
  }

  const progress = points % 100;
  const nextMilestone = Math.ceil((points + 1) / 500) * 500;
  const toMilestone = Math.max(0, nextMilestone - points);
  const milestoneProgress = Math.min(100, ((500 - toMilestone) / 500) * 100);

  return (
    <main className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="glass-panel relative overflow-hidden p-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-saffron/10 blur-3xl" aria-hidden />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-micro font-bold uppercase tracking-[0.2em] text-saffron">Points balance</p>
              <p className="mt-3 font-display text-6xl font-bold tabular-nums leading-none text-bone">{points}</p>
            </div>
            <RewardRing points={points} size={88} />
          </div>
          <p className="mt-3 text-sm text-ash">{user.name ?? 'Guest'} · every game and order moves you closer.</p>
          <div className="mt-7">
            <div className="mb-2 flex justify-between text-xs text-ash">
              <span>Next badge</span>
              <span className="tabular-nums">{progress}/100</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-gradient-to-r from-saffron to-ember transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="mt-5 rounded-control border border-line/70 bg-ink/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-bone">Next treat</p>
              <p className="font-display text-sm text-saffron tabular">{toMilestone} pts to go</p>
            </div>
            <p className="mt-1 text-xs text-ash">{nextMilestone} pts unlocks a free dessert on the house.</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-mint transition-[width] duration-500" style={{ width: `${milestoneProgress}%` }} />
            </div>
          </div>
          <div className="ticket-rule my-6" />
          <p className="flex items-center gap-2 text-sm text-ash">
            <Sparkles className="h-4 w-4 text-mint" aria-hidden />
            Earn points from orders and games while you wait.
          </p>
          <Link
            href="/games/start"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-saffron px-5 text-sm font-semibold text-ink shadow-lift transition-colors hover:bg-chili hover:text-bone"
          >
            Play for more points
          </Link>
        </section>

        <section className="glass-panel p-6">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-saffron" aria-hidden />
            <h1 className="font-display text-2xl font-bold">Reward history</h1>
          </div>
          {loading ? (
            <div className="mt-5 space-y-2">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-14" />
              ))}
            </div>
          ) : rewards.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-line p-8 text-center">
              <p className="font-display text-lg">No rewards yet</p>
              <p className="mt-1 text-sm text-ash">Play a game at your table to earn your first points.</p>
              <Link className="mt-4 inline-block text-sm font-semibold text-saffron" href="/games/start">
                Find a game
              </Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {rewards.map((reward) => (
                <li key={reward.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{reward.description ?? reward.type}</p>
                    <p className="text-xs text-ash">{new Date(reward.createdAt).toLocaleString()}</p>
                  </div>
                  <span className="font-display text-lg text-mint">+{reward.points}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {lastGain !== null && lastGain > 0 && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 backdrop-blur-sm" role="status">
          <div className="text-center">
            <div className="mx-auto h-48 w-48">
              <RewardBurst />
            </div>
            <p className="font-display text-4xl font-bold text-saffron">+{lastGain}</p>
            <p className="mt-1 text-sm text-bone">points added</p>
          </div>
        </div>
      )}
    </main>
  );
}
