'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { Socket } from 'socket.io-client';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusPill } from '@/components/ui/StatusPill';
import { useReducedMotion, useSocketEvent } from '@/lib/hooks';
import { getSocket } from '@/lib/socket';
import { cn, GAME_LABEL } from '@/lib/ui';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetGame, setScore, setSession, submitGame } from '@/store/slices/gameSlice';
import { pushToast } from '@/store/slices/uiSlice';
import type { GameMoveAction, GameType } from '@/types';
import { MemoryMatch } from './MemoryMatch';
import { TicTacToe } from './TicTacToe';
import { TriviaQuiz } from './TriviaQuiz';
import { WordScramble } from './WordScramble';

const RewardBurst = dynamic(() => import('@/components/three/RewardBurst'), {
  ssr: false,
  loading: () => <div className="h-36 w-36 rounded-full border border-line/60" />,
});

export interface GameResult {
  score: number;
  won: boolean;
  wrongAnswers: number;
  detail: string;
}

export interface GameScreenProps {
  score: number;
  onMove: (action: GameMoveAction) => void;
  onFinish: (result: GameResult) => void;
}

interface ScoreUpdate {
  sessionId: string;
  score: number;
  timestamp: number;
}

export function GameHost({
  sessionId,
  initialGameType,
}: {
  sessionId: string;
  initialGameType: GameType;
}) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [sentScore, setSentScore] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const serverScore = useRef<number | null>(null);
  const finished = useRef(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const reduced = useReducedMotion();
  const score = useAppSelector((state) => state.game.score);
  const submitting = useAppSelector((state) => state.game.submitting);

  useEffect(() => {
    dispatch(resetGame());
    dispatch(setSession({ sessionId, gameType: initialGameType }));
  }, [dispatch, initialGameType, sessionId]);

  useEffect(() => {
    setSocket(getSocket());
  }, []);

  useEffect(() => {
    if (!socket) return;
    const sync = () => setConnected(socket.connected);
    sync();
    socket.on('connect', sync);
    socket.on('disconnect', sync);
    return () => {
      socket.off('connect', sync);
      socket.off('disconnect', sync);
    };
  }, [socket]);

  useSocketEvent<ScoreUpdate>(
    'game:score:update',
    (payload) => {
      if (payload.sessionId !== sessionId) return;
      serverScore.current = payload.score;
      dispatch(setScore(payload.score));
      setLastSync(payload.timestamp);
    },
    socket,
  );

  const emitMove = useCallback(
    (action: GameMoveAction) => {
      socket?.emit('game:move', { sessionId, action });
    },
    [sessionId, socket],
  );

  const send = useCallback(
    async (next: GameResult) => {
      setSubmitError(null);
      const finalScore = Math.max(next.score, serverScore.current ?? 0);
      setSentScore(finalScore);

      try {
        await dispatch(
          submitGame({
            sessionId,
            gameType: initialGameType,
            score: finalScore,
            won: next.won,
            wrongAnswers: next.wrongAnswers,
          }),
        ).unwrap();
        dispatch(
          pushToast({
            tone: 'success',
            title: 'Score sent',
            detail: `${finalScore} points added to your ticket.`,
          }),
        );
        router.push('/rewards');
      } catch (reason) {
        const message = reason instanceof Error ? reason.message : 'Could not send your score.';
        setSubmitError(message);
        dispatch(pushToast({ tone: 'error', title: 'Score not sent', detail: message }));
      }
    },
    [dispatch, initialGameType, router, sessionId],
  );

  const finish = useCallback(
    (next: GameResult) => {
      if (finished.current) return;
      finished.current = true;
      setResult(next);
      playSound(next.won ? 'bell' : 'pop');
      vibrate(next.won ? [12, 40, 18] : 14);
      void send(next);
    },
    [send],
  );

  function renderGame() {
    const props: GameScreenProps = { score, onMove: emitMove, onFinish: finish };

    switch (initialGameType) {
      case 'memory':
        return <MemoryMatch {...props} />;
      case 'trivia':
        return <TriviaQuiz {...props} />;
      case 'word-scramble':
        return <WordScramble {...props} />;
      default:
        return <TicTacToe {...props} />;
    }
  }

  if (!socket) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <div>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-10 w-48" />
            <Skeleton className="mt-8 h-20 w-28" />
          </div>
          <div className="grid grid-cols-3 gap-2" aria-hidden>
            {Array.from({ length: 9 }, (_, index) => (
              <Skeleton key={index} className="aspect-square" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside>
          <p className="text-xs text-ash">Session {sessionId.slice(0, 8)}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight">{GAME_LABEL[initialGameType]}</h1>

          <div className="mt-6 border-y border-line py-5">
            <p className="text-xs text-ash">Live score</p>
            <p className="mt-1 font-display text-6xl tabular-nums leading-none text-saffron" aria-live="polite">
              {score}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ash">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                connected ? 'animate-pulseDot bg-mint' : 'bg-ash',
              )}
              aria-hidden
            />
            <span>{connected ? 'Line open' : 'Playing offline'}</span>
            {lastSync && (
              <span className="text-ash/70">
                synced {new Date(lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>

          <div className="mt-5">
            <StatusPill status={result ? 'READY' : 'CONFIRMED'} />
          </div>
        </aside>

        <section
          className={cn(
            'surface min-h-[26rem] p-4 shadow-ticket sm:p-6',
            !reduced && 'perspective-[900px] [transform:rotateX(1.5deg)] [transform-style:preserve-3d]',
          )}
        >
          {result ? (
            <div className="mx-auto flex min-h-[22rem] max-w-md flex-col items-center justify-center text-center">
              <div className="h-36 w-36" aria-hidden>
                <RewardBurst />
              </div>
              <p className="mt-2 font-display text-3xl tracking-tight">{result.won ? 'Ticket won.' : 'Ticket closed.'}</p>
              <p className="mt-3 text-sm leading-6 text-ash">{result.detail}</p>
              <p className="mt-5 font-display text-6xl tabular-nums text-saffron">
                {sentScore ?? result.score}
              </p>
              <p className="mt-1 text-xs text-ash">Final score</p>
              <p className="mt-3 text-xs text-ash">{result.wrongAnswers} wrong answers</p>

              {submitError && (
                <div role="alert" className="mt-6 w-full border border-chili/50 bg-chili/10 p-4 text-left">
                  <p className="text-sm text-chili">{submitError}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-3"
                    loading={submitting}
                    onClick={() => void send(result)}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden />
                    Try again
                  </Button>
                </div>
              )}

              <Button
                type="button"
                size="lg"
                className="mt-8"
                loading={submitting}
                disabled={submitting}
                onClick={() => router.push('/rewards')}
              >
                View rewards
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          ) : (
            renderGame()
          )}
        </section>
      </div>
    </main>
  );
}
