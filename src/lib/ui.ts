export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

export const STATUS_LABEL: Record<string, string> = {
  PENDING: 'In the queue',
  CONFIRMED: 'Accepted',
  PREPARING: 'On the pass',
  READY: 'Ready to collect',
  SERVED: 'Served',
  CANCELLED: 'Cancelled',
};

export const GAME_LABEL: Record<string, string> = {
  'tic-tac-toe': 'Tic-Tac-Toe',
  memory: 'Memory Match',
  trivia: 'Trivia Quiz',
  'word-scramble': 'Word Scramble',
};

export function spiceLabel(level: number): string {
  return ['Mild', 'Warm', 'Spicy', 'Hot', 'Fiery', 'Inferno'][Math.max(0, Math.min(5, level))];
}
