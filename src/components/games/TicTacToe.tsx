'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/ui';
import type { GameScreenProps } from './GameHost';

type Mark = 'X' | 'O';
type Board = Array<Mark | null>;
type Outcome = { mark: Mark; line: number[] } | null;

const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function outcome(board: Board): Outcome {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a] as Mark, line };
    }
  }
  return null;
}

function minimax(board: Board, player: Mark, depth: number): number {
  const result = outcome(board);

  if (result) return result.mark === 'O' ? 10 - depth : depth - 10;
  if (board.every(Boolean)) return 0;

  let best = player === 'O' ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;

  for (let index = 0; index < 9; index += 1) {
    if (board[index]) continue;
    board[index] = player;
    const value = minimax(board, player === 'O' ? 'X' : 'O', depth + 1);
    board[index] = null;
    best = player === 'O' ? Math.max(best, value) : Math.min(best, value);
  }

  return best;
}

function bestMove(board: Board): number {
  let best = Number.NEGATIVE_INFINITY;
  let choice = -1;

  for (let index = 0; index < 9; index += 1) {
    if (board[index]) continue;
    board[index] = 'O';
    const value = minimax(board, 'X', 1);
    board[index] = null;
    if (value > best) {
      best = value;
      choice = index;
    }
  }

  return choice;
}

export function TicTacToe({ score, onMove, onFinish }: GameScreenProps) {
  const [board, setBoard] = useState<Board>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>('X');
  const [localScore, setLocalScore] = useState(score);
  const [gain, setGain] = useState<number | null>(null);
  const [note, setNote] = useState('You play X. Take three in a row.');
  const [over, setOver] = useState(false);
  const scoreRef = useRef(score);
  const timer = useRef<number | null>(null);
  const ended = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function award(points: number) {
    scoreRef.current += points;
    setLocalScore(scoreRef.current);
    setGain(points);
    onMove({ points, mark: 'X' });
  }

  function close(finalScore: number, won: boolean, detail: string, wrongAnswers: number) {
    if (ended.current) return;
    ended.current = true;
    setOver(true);
    setNote(detail);
    onFinish({ score: Math.max(0, finalScore), won, wrongAnswers, detail });
  }

  function play(index: number) {
    if (over || turn !== 'X' || board[index]) return;

    const next: Board = [...board];
    next[index] = 'X';
    setBoard(next);

    const result = outcome(next);

    if (result?.mark === 'X') {
      award(30);
      close(scoreRef.current, true, 'Three in a row. The kitchen owes you.', 0);
      return;
    }

    if (next.every(Boolean)) {
      award(10);
      close(scoreRef.current, false, 'A draw. Clear the board and go again.', 0);
      return;
    }

    setTurn('O');
    setNote('The house is lining up a reply.');

    timer.current = window.setTimeout(() => {
      const move = bestMove(next);
      if (move < 0) return;

      const after: Board = [...next];
      after[move] = 'O';
      setBoard(after);

      const aiResult = outcome(after);

      if (aiResult?.mark === 'O') {
        onMove({ wrong: true, mark: 'O' });
        close(scoreRef.current, false, 'The house took the round.', 1);
        return;
      }

      if (after.every(Boolean)) {
        award(10);
        close(scoreRef.current, false, 'A draw. Clear the board and go again.', 0);
        return;
      }

      setTurn('X');
      setNote('Your turn.');
    }, reduced ? 0 : 360);
  }

  const current = outcome(board);

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ash">Round one</p>
          <h2 className="mt-1 font-display text-2xl">Three in a row.</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-ash">Your tally</p>
          <p className="mt-1 font-display text-3xl tabular-nums text-saffron" aria-live="polite">
            {localScore}
          </p>
        </div>
      </div>

      {gain !== null && <p className="mb-3 text-sm text-mint">+{gain} points</p>}

      <div className={cn('mx-auto w-full max-w-sm', !reduced && 'perspective-[720px]')}>
        <div
          className={cn(
            'grid grid-cols-3 gap-2',
            !reduced && '[transform:rotateX(6deg)] [transform-style:preserve-3d]',
          )}
        >
          {board.map((cell, index) => {
            const row = Math.floor(index / 3) + 1;
            const column = (index % 3) + 1;
            const winning = current?.line.includes(index) ?? false;

            return (
              <button
                key={index}
                type="button"
                disabled={over || turn !== 'X' || cell !== null}
                aria-label={`Row ${row}, column ${column}, ${cell ? `${cell} played` : 'empty'}`}
                onClick={() => play(index)}
                className={cn(
                  'relative aspect-square border font-display text-4xl transition-transform sm:text-5xl',
                  winning ? 'border-saffron bg-saffron/10' : 'border-line bg-panel/70',
                  cell === 'X' ? 'text-saffron' : 'text-mint',
                  !reduced && '[transform:translateZ(16px)] hover:[transform:translateZ(24px)]',
                )}
              >
                <span aria-hidden>{cell}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-5 min-h-5 text-center text-sm text-ash" aria-live="polite">
        {note}
      </p>

      <div className="ticket-rule my-5" />
      <p className="text-xs text-ash">Win +30 · draw +10 · the house plays to win</p>
    </div>
  );
}
