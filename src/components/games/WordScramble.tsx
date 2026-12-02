'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/ui';
import type { GameScreenProps } from './GameHost';

const WORDS = [
  { scrambled: 'REBGRU', answer: 'burger', hint: 'A grilled classic.' },
  { scrambled: 'DALAS', answer: 'salad', hint: 'Something green.' },
  { scrambled: 'ZAPPI', answer: 'pizza', hint: 'A round favorite.' },
];

export function WordScramble({ score, onMove, onFinish }: GameScreenProps) {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [hints, setHints] = useState(0);
  const [localScore, setLocalScore] = useState(score);
  const [note, setNote] = useState('Put the letters in order.');
  const scoreRef = useRef(score);
  const ended = useRef(false);
  const reduced = useReducedMotion();

  function award(points: number) {
    scoreRef.current += points;
    setLocalScore(scoreRef.current);
    onMove({ points, word: WORDS[index].answer });
  }

  function penalize() {
    scoreRef.current = Math.max(0, scoreRef.current - 1);
    setLocalScore(scoreRef.current);
    onMove({ wrong: true, word: WORDS[index].answer });
  }

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const guess = input.trim().toLowerCase();
    if (!guess) {
      setNote('Type a word first.');
      return;
    }

    const word = WORDS[index];

    if (guess !== word.answer) {
      setTries((value) => value + 1);
      setWrong((value) => value + 1);
      setInput('');
      setNote('Not that word. Try a different order.');
      penalize();
      return;
    }

    const points = tries === 0 && hints === 0 ? 25 : 15;
    award(points);

    if (index === WORDS.length - 1) {
      if (ended.current) return;
      ended.current = true;
      onFinish({
        score: Math.max(0, scoreRef.current),
        won: true,
        wrongAnswers: wrong,
        detail: 'Every word found. The order is back on the ticket.',
      });
      return;
    }

    setIndex((value) => value + 1);
    setInput('');
    setTries(0);
    setHints(0);
    setNote(`${word.hint} +${points} points.`);
  }

  function reveal() {
    if (hints >= WORDS[index].answer.length - 1) return;
    setHints((value) => value + 1);
    scoreRef.current = Math.max(0, scoreRef.current - 2);
    setLocalScore(scoreRef.current);
    onMove({ points: -2, hint: true });
    setNote('The kitchen reveals a letter.');
  }

  const word = WORDS[index];

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ash">
            Word {index + 1} of {WORDS.length}
          </p>
          <h2 className="mt-1 font-display text-2xl">Unscramble the order.</h2>
        </div>
        <p className="font-display text-3xl tabular-nums text-saffron" aria-live="polite">
          {localScore}
        </p>
      </div>

      <p className="text-sm text-ash">{word.hint}</p>

      <div className={cn('mt-4 flex flex-wrap gap-2', !reduced && 'perspective-[600px]')}>
        {word.scrambled.split('').map((letter, position) => (
          <span
            key={`${index}-${position}`}
            className={cn(
              'grid h-12 w-11 place-items-center border border-line bg-panel font-display text-xl',
              !reduced && (position % 2 === 0 ? '[transform:rotateY(-7deg)]' : '[transform:rotateY(7deg)]'),
            )}
          >
            {letter}
          </span>
        ))}
      </div>

      {hints > 0 && (
        <p className="mt-4 text-sm text-mint" aria-live="polite">
          Letter {hints}: {word.answer.slice(0, hints)}
        </p>
      )}

      <form onSubmit={check} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="scramble-answer" className="sr-only">
          Your word
        </label>
        <input
          id="scramble-answer"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type the word"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="scramble-note"
          className="field uppercase tracking-[0.2em]"
        />
        <Button type="submit" size="lg">
          Check word
        </Button>
      </form>

      <p id="scramble-note" className="mt-3 min-h-5 text-sm text-ash" aria-live="polite">
        {note}
      </p>

      <div className="ticket-rule my-5" />
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ash">
        <p>First try +25 · later +15 · wrong −1</p>
        <button
          type="button"
          onClick={reveal}
          className="underline decoration-line underline-offset-4 hover:text-saffron"
        >
          Reveal a letter (−2)
        </button>
      </div>
    </div>
  );
}
