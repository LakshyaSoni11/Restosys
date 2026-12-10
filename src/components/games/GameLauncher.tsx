'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Grid3X3, Layers, Lightbulb, Shuffle, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RewardRing } from '@/components/ui/RewardRing';
import { cn, GAME_LABEL } from '@/lib/ui';
import { playSound } from '@/lib/audio';
import { vibrate } from '@/lib/haptics';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSession, startGame } from '@/store/slices/gameSlice';
import { pushToast } from '@/store/slices/uiSlice';
import type { GameType } from '@/types';

interface GameChoice {
  type: GameType;
  number: string;
  rule: string;
  reward: string;
  icon: LucideIcon;
}

const GAMES: GameChoice[] = [
  {
    type: 'tic-tac-toe',
    number: '01',
    rule: 'Three in a row. You take X, the house takes O.',
    reward: 'Win +30 · draw +10 · ~1 min',
    icon: Grid3X3,
  },
  {
    type: 'memory',
    number: '02',
    rule: 'Turn over twelve tickets and find six matching pairs.',
    reward: 'Match +2 · full board +10 · ~2 min',
    icon: Layers,
  },
  {
    type: 'trivia',
    number: '03',
    rule: 'Five questions from the pass. A wrong answer costs a point.',
    reward: 'Correct +10 · two misses still wins · ~1 min',
    icon: Lightbulb,
  },
  {
    type: 'word-scramble',
    number: '04',
    rule: 'Put menu words back in order. The first try pays best.',
    reward: 'First try +25 · later +15 · ~1 min',
    icon: Shuffle,
  },
];

export function GameLauncher({ tableId }: { tableId: string | null }) {
  const [selection, setSelection] = useState<GameType>('tic-tac-toe');
  const [tableCode, setTableCode] = useState(tableId ?? '');
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const starting = useAppSelector((state) => state.game.starting);
  const points = useAppSelector((state) => state.reward.points);
  const selected = GAMES.find((game) => game.type === selection) ?? GAMES[0];

  async function launch() {
    const code = tableCode.trim();

    if (!code) {
      setError('Add the table code from your QR ticket.');
      return;
    }

    setError(null);

    try {
      const result = await dispatch(startGame({ gameType: selection, tableId: code })).unwrap();
      dispatch(setSession({ sessionId: result.sessionId, gameType: selection }));
      dispatch(
        pushToast({
          tone: 'info',
          title: 'Game on',
          detail: `${GAME_LABEL[selection]} · table ${code}`,
        }),
      );
      playSound('coin');
      vibrate([10, 30, 10]);
      router.push(`/games/${encodeURIComponent(result.sessionId)}?game=${selection}`);
    } catch (reason) {
      vibrate(24);
      setError(reason instanceof Error ? reason.message : 'Could not start the game.');
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <div className="flex items-center gap-2">
            <span className="h-px w-8 bg-saffron" aria-hidden />
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-saffron">The arcade corner</p>
          </div>
          <h1 className="mt-4 font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">
            Turn the wait
            <br />
            into points.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ash">
            Pick a ticket, keep your table code handy, and let the kitchen catch up while you play.
          </p>

          <div className="mt-8 space-y-2" role="group" aria-label="Choose a game">
            {GAMES.map((game) => {
              const Icon = game.icon;
              const active = game.type === selection;

              return (
                <button
                  key={game.type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelection(game.type);
                    playSound('pop');
                    vibrate(8);
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-card border px-3 py-4 text-left transition-colors sm:gap-4 sm:px-4',
                    active
                      ? 'border-saffron/60 bg-saffron/10 shadow-lift'
                      : 'border-line/80 bg-panel/40 hover:border-ash/50 hover:bg-panel/70',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center border font-display text-sm tabular-nums',
                      active ? 'border-saffron text-saffron' : 'border-line text-ash',
                    )}
                  >
                    {game.number}
                  </span>
                  <Icon
                    className={cn('hidden h-5 w-5 shrink-0 sm:block', active ? 'text-saffron' : 'text-ash')}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block font-display text-lg sm:text-xl', active ? 'text-bone' : 'text-ash')}>
                      {GAME_LABEL[game.type]}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-ash sm:text-sm">{game.rule}</span>
                  </span>
                  <span className="hidden shrink-0 text-right text-xs text-mint lg:block">{game.reward}</span>
                </button>
              );
            })}
          </div>
        </section>

        <aside>
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg">Your ticket</p>
                <p className="text-[11px] font-semibold text-ash">Points ride with the score</p>
              </div>
              <RewardRing points={points} size={46} />
            </div>

            <div className="ticket-rule my-5" />

            {tableId ? (
              <div>
                <p className="text-xs text-ash">Table code</p>
                <p className="mt-1 font-display text-2xl text-bone">{tableCode}</p>
              </div>
            ) : (
              <div>
                <label htmlFor="table-code" className="text-xs text-ash">
                  Table code
                </label>
                <input
                  id="table-code"
                  value={tableCode}
                  onChange={(event) => setTableCode(event.target.value)}
                  placeholder="e.g. T-04"
                  autoComplete="off"
                  className="field mt-2"
                />
              </div>
            )}

            <div className="mt-5 border-l-2 border-saffron/60 pl-3">
              <p className="text-xs text-ash">Selected</p>
              <p className="mt-1 font-display text-xl text-saffron">{GAME_LABEL[selection]}</p>
            </div>

            {error && (
              <p role="alert" className="mt-5 border border-chili/50 bg-chili/10 p-3 text-sm text-chili">
                {error}
              </p>
            )}

            <Button
              type="button"
              size="lg"
              className="mt-6 w-full"
              loading={starting}
              disabled={starting}
              onClick={() => void launch()}
            >
              Start {GAME_LABEL[selection]}
            </Button>
          </div>

          <div className="mt-4 border-l-2 border-line pl-4">
            <p className="font-display text-sm text-bone">House rules</p>
            <p className="mt-1 text-xs leading-5 text-ash">{selected.rule}</p>
            <p className="mt-2 text-xs text-mint">{selected.reward}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
