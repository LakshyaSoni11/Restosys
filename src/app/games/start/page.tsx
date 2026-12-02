import { GameLauncher } from '@/components/games/GameLauncher';

function first(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default function StartGamePage({ searchParams }: { searchParams?: { table?: string | string[] } }) {
  return <GameLauncher tableId={first(searchParams?.table)} />;
}
