import Link from 'next/link';
import { GameHost } from '@/components/games/GameHost';
import type { GameType } from '@/types';

const GAME_TYPES: GameType[] = ['tic-tac-toe', 'memory', 'trivia', 'word-scramble'];

function isGameType(value: string): value is GameType {
  return GAME_TYPES.includes(value as GameType);
}

function first(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default function GameSessionPage({
  params,
  searchParams,
}: {
  params: { sessionId: string };
  searchParams?: { game?: string | string[] };
}) {
  const requested = first(searchParams?.game);

  if (requested && !isGameType(requested)) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-20 sm:px-6">
        <div className="border-l-4 border-chili bg-panel p-6 shadow-ticket">
          <p className="text-xs text-ash">Ticket problem</p>
          <h1 className="mt-2 font-display text-3xl">That game is not on the menu.</h1>
          <p className="mt-3 text-sm leading-6 text-ash">
            We could not find &ldquo;{requested}&rdquo; in the game list. Head back and pick another ticket.
          </p>
          <Link
            href="/games/start"
            className="mt-6 inline-flex border border-saffron px-4 py-2.5 text-sm font-semibold text-saffron hover:bg-saffron hover:text-ink"
          >
            Back to games
          </Link>
        </div>
      </main>
    );
  }

  const gameType = requested ? (requested as GameType) : 'tic-tac-toe';

  return <GameHost sessionId={params.sessionId} initialGameType={gameType} />;
}
