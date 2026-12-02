'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/ui';
import type { GameMoveAction } from '@/types';
import type { GameScreenProps } from './GameHost';

interface Card {
  id: number;
  pair: string;
  label: string;
}

const INITIAL_CARDS: Card[] = [
  { id: 0, pair: 'burger', label: 'BU' },
  { id: 1, pair: 'salad', label: 'SA' },
  { id: 2, pair: 'pizza', label: 'PI' },
  { id: 3, pair: 'chips', label: 'CH' },
  { id: 4, pair: 'cake', label: 'CA' },
  { id: 5, pair: 'drink', label: 'DR' },
  { id: 6, pair: 'cake', label: 'CA' },
  { id: 7, pair: 'burger', label: 'BU' },
  { id: 8, pair: 'drink', label: 'DR' },
  { id: 9, pair: 'pizza', label: 'PI' },
  { id: 10, pair: 'salad', label: 'SA' },
  { id: 11, pair: 'chips', label: 'CH' },
];

function shuffled(cards: Card[]): Card[] {
  const next = [...cards];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

export function MemoryMatch({ score, onMove, onFinish }: GameScreenProps) {
  const [cards, setCards] = useState<Card[]>(INITIAL_CARDS);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [busy, setBusy] = useState(false);
  const [localScore, setLocalScore] = useState(score);
  const [note, setNote] = useState('Find six pairs.');
  const scoreRef = useRef(score);
  const flipTimer = useRef<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    return () => {
      if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
    };
  }, []);

  function award(points: number, extra: GameMoveAction = {}) {
    scoreRef.current = Math.max(0, scoreRef.current + points);
    setLocalScore(scoreRef.current);
    onMove({ ...extra, points });
  }

  function penalize() {
    scoreRef.current = Math.max(0, scoreRef.current - 1);
    setLocalScore(scoreRef.current);
    onMove({ wrong: true });
  }

  function flip(index: number) {
    if (busy || flipped.includes(index) || matched.includes(cards[index].pair) || flipped.length === 2) return;

    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;

    setBusy(true);
    const first = cards[next[0]];
    const second = cards[next[1]];

    if (first.pair === second.pair) {
      const nextMatched = [...matched, first.pair];
      setMatched(nextMatched);
      setFlipped([]);
      setBusy(false);
      setNote(`${first.label} matched.`);
      award(2, { matched: true });

      if (nextMatched.length === 6) {
        award(10, { won: true });
        setRunning(false);
        onFinish({
          score: scoreRef.current,
          won: true,
          wrongAnswers: wrong,
          detail: 'All six pairs matched. The board is clear.',
        });
      }
      return;
    }

    setWrong((value) => value + 1);
    setNote('Not a pair. Try again.');
    penalize();
    flipTimer.current = window.setTimeout(
      () => {
        setFlipped([]);
        setBusy(false);
      },
      reduced ? 220 : 650,
    );
  }

  function dealAgain() {
    if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
    setCards(shuffled(INITIAL_CARDS));
    setFlipped([]);
    setMatched([]);
    setWrong(0);
    setSeconds(0);
    setRunning(true);
    setBusy(false);
    setNote('Fresh deal. Find six pairs.');
    scoreRef.current = score;
    setLocalScore(score);
  }

  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const remaining = String(seconds % 60).padStart(2, '0');

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ash">Six pairs · twelve tickets</p>
          <h2 className="mt-1 font-display text-2xl">Memory match</h2>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs text-ash">Score</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-saffron" aria-live="polite">
              {localScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-ash">Time</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-bone">
              {minutes}:{remaining}
            </p>
          </div>
        </div>
      </div>

      <p className="min-h-5 text-sm text-ash" aria-live="polite">
        {note}
      </p>

      <div
        className={cn(
          'mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4',
          !reduced && 'perspective-[900px] [transform:rotateX(3deg)] [transform-style:preserve-3d]',
        )}
      >
        {cards.map((card, index) => {
          const isUp = flipped.includes(index) || matched.includes(card.pair);
          const isMatched = matched.includes(card.pair);

          return (
            <button
              key={card.id}
              type="button"
              aria-label={isUp ? `${card.label} card` : 'Face-down card'}
              aria-pressed={isUp}
              onClick={() => flip(index)}
              className={cn('relative aspect-square w-full', !reduced && '[perspective:700px]')}
            >
              {reduced ? (
                <span
                  className={cn(
                    'grid h-full w-full place-items-center border font-display text-xl',
                    isMatched
                      ? 'border-mint/60 bg-mint/10 text-mint'
                      : isUp
                        ? 'border-saffron bg-saffron/10 text-saffron'
                        : 'border-line bg-panel text-ash',
                  )}
                >
                  {isUp ? card.label : '?'}
                </span>
              ) : (
                <span
                  className={cn(
                    'relative block h-full w-full [backface-visibility:hidden] [transform-style:preserve-3d] transition-transform duration-500',
                    isUp && '[transform:rotateY(180deg)]',
                  )}
                >
                  <span className="absolute inset-0 grid place-items-center border border-line bg-panel font-display text-xl text-ash [backface-visibility:hidden]">
                    ?
                  </span>
                  <span
                    className={cn(
                      'absolute inset-0 grid place-items-center border font-display text-xl [backface-visibility:hidden] [transform:rotateY(180deg)]',
                      isMatched
                        ? 'border-mint/60 bg-mint/10 text-mint'
                        : 'border-saffron bg-saffron/10 text-saffron',
                    )}
                  >
                    {card.label}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="ticket-rule my-5" />
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ash">
        <p>Match +2 · full board +10 · miss −1</p>
        <button
          type="button"
          onClick={dealAgain}
          className="underline decoration-line underline-offset-4 hover:text-saffron"
        >
          Fresh deal
        </button>
      </div>
    </div>
  );
}
