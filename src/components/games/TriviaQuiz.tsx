'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/ui';
import type { GameScreenProps } from './GameHost';

const QUESTIONS = [
  {
    prompt: 'Which dish is marked as the fiery option?',
    options: ['Garden salad', 'Hot wings', 'Chocolate cake'],
    answer: 1,
    note: 'Hot wings bring the chili.',
  },
  {
    prompt: 'Which order includes dairy?',
    options: ['Classic burger', 'Garden salad', 'Chocolate cake'],
    answer: 2,
    note: 'Chocolate cake covers the dairy.',
  },
  {
    prompt: 'What is the pass in a kitchen?',
    options: ['The plating counter', 'The dining room', 'The receipt printer'],
    answer: 0,
    note: 'The pass is where plates leave the line.',
  },
  {
    prompt: 'Which spice level is the mildest?',
    options: ['Mild', 'Hot', 'Fiery'],
    answer: 0,
    note: 'Mild sits at the bottom of the scale.',
  },
  {
    prompt: 'How many tables are in a full seeded room?',
    options: ['8', '12', '20'],
    answer: 1,
    note: 'Twelve tables are seeded.',
  },
];

export function TriviaQuiz({ score, onMove, onFinish }: GameScreenProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [localScore, setLocalScore] = useState(score);
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState('Choose one answer.');
  const scoreRef = useRef(score);
  const ended = useRef(false);
  const reduced = useReducedMotion();

  function award(points: number) {
    scoreRef.current += points;
    setLocalScore(scoreRef.current);
    onMove({ points, question: index });
  }

  function penalize() {
    scoreRef.current = Math.max(0, scoreRef.current - 1);
    setLocalScore(scoreRef.current);
    onMove({ wrong: true, question: index });
  }

  function answer(choice: number) {
    if (picked !== null) return;

    const question = QUESTIONS[index];
    const correct = choice === question.answer;
    setPicked(choice);

    if (correct) {
      award(10);
      setNote(`${question.note} +10 points.`);
    } else {
      setWrong((value) => value + 1);
      penalize();
      setNote(`${question.note} That one missed.`);
    }
  }

  function advance() {
    if (picked === null) return;

    if (index === QUESTIONS.length - 1) {
      if (ended.current) return;
      ended.current = true;
      onFinish({
        score: Math.max(0, scoreRef.current),
        won: wrong <= 1,
        wrongAnswers: wrong,
        detail: wrong <= 1 ? 'A sharp palate. The pass is impressed.' : 'A few misses, but the ticket is cleared.',
      });
      return;
    }

    setIndex((value) => value + 1);
    setPicked(null);
    setNote('Choose one answer.');
  }

  const question = QUESTIONS[index];

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ash">
            Question {index + 1} of {QUESTIONS.length}
          </p>
          <h2 className="mt-1 font-display text-2xl">From the pass.</h2>
        </div>
        <p className="font-display text-3xl tabular-nums text-saffron" aria-live="polite">
          {localScore}
        </p>
      </div>

      <div className="flex gap-1" aria-hidden>
        {QUESTIONS.map((item, position) => (
          <span
            key={item.prompt}
            className={cn('h-1 flex-1', position <= index ? 'bg-saffron' : 'bg-line')}
          />
        ))}
      </div>

      <p className="mt-6 font-display text-xl leading-8 sm:text-2xl">{question.prompt}</p>

      <div className={cn('mt-5 space-y-2', !reduced && 'perspective-[800px]')}>
        {question.options.map((option, choice) => {
          const chosen = picked === choice;
          const correct = picked !== null && choice === question.answer;
          const missed = picked === choice && !correct;

          return (
            <button
              key={option}
              type="button"
              disabled={picked !== null}
              aria-pressed={chosen}
              onClick={() => answer(choice)}
              className={cn(
                'flex w-full items-center gap-3 border px-4 py-3 text-left transition-colors',
                correct
                  ? 'border-mint bg-mint/10 text-mint'
                  : missed
                    ? 'border-chili bg-chili/10 text-chili'
                    : 'border-line bg-panel/60 text-bone hover:border-saffron',
                !reduced && '[transform:rotateX(2deg)]',
                chosen && !reduced && '[transform:translateZ(18px)]',
              )}
            >
              <span className="font-display text-sm text-ash">{choice + 1}</span>
              <span className="flex-1">{option}</span>
              {correct && <span className="text-xs">Correct</span>}
              {missed && <span className="text-xs">Missed</span>}
            </button>
          );
        })}
      </div>

      <p className="mt-4 min-h-5 text-sm text-ash" aria-live="polite">
        {note}
      </p>

      <div className="ticket-rule my-5" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ash">Correct +10 · miss −1 · two misses still wins</p>
        <Button
          type="button"
          size="sm"
          variant={picked === null ? 'ghost' : 'primary'}
          disabled={picked === null}
          onClick={advance}
        >
          {index === QUESTIONS.length - 1 ? 'Close ticket' : 'Next question'}
        </Button>
      </div>
    </div>
  );
}
