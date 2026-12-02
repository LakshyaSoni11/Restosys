# Game Integration Guide

## Purpose
While customers wait for their food, they can launch lightweight HTML5 games through the QR‑code‑linked menu. The backend only stores session identifiers, scores and triggers reward calculations; all game logic runs in the browser.

## Supported Game Types
1. **Tic‑Tac‑Toe** – 2‑player or player‑vs‑AI. Moves are sent via Socket.IO (`game:move`) and the server validates the move, updates the board state and broadcasts `game:score:update`.
2. **Memory Match** – a card‑flipping game. The list of pairs, flipped cards and timer are stored in Redis under `game:{sessionId}`. When all pairs are matched, the player receives a bonus.
3. **Trivia Quiz** – multiple‑choice questions about the restaurant’s menu or general knowledge. Each correct answer adds points; a wrong answer deducts a small amount.
4. **Word Scramble** – letters are rearranged to form a word related to the menu. The first correct answer earns extra points.

## Integration Flow
1. **Start a game** – Customer taps “Play Game” on the menu. The frontend sends `POST /games/start { gameType }`. The API creates a Redis key `game:{sessionId}` with `score: 0`, `startedAt: now`, and returns `sessionId` to the UI.
2. **Make moves** – During the game, the client emits `game:move { sessionId, action }` (or calls `POST /games/move`). The server validates the action, updates the Redis state, and broadcasts `game:score:update { sessionId, score, timestamp }` to the customer’s Socket.IO room (`customer:{userId}`).
3. **Submit final score** – When the game ends, the client sends `POST /games/submit { gameType, score }`. The API enqueues a BullMQ job `reward-calculation` (payload: `{ userId, sessionId, gameType, score }`). The worker computes points (e.g., base + bonus for win, time‑spent multiplier) and updates the user’s `Reward` record. It then emits `reward:updated` to the customer’s room.
4. **Display rewards** – The UI updates the points balance and shows any newly unlocked reward badges.

## API Endpoints (Games)
| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | /games/start | user | `{ gameType: "tic-tac-toe" | "memory" | "trivia" | "word-scramble" }` | Create a new game session, initialise Redis state, return `sessionId`. |
| POST | /games/submit | user | `{ gameType, score: number }` | Submit final score, trigger reward‑calculation queue. |
| (optional) POST | /games/move | user | `{ sessionId, action }` | Server‑side validation of a move (used if moves are not handled purely on the client via Socket.IO). |

## Socket.IO Events
| Event | Room | Payload | Purpose |
|---|---|---|---|
| `game:move` | `customer:{userId}` | `{ sessionId, action }` | Client requests a move; server validates & updates Redis, then emits `game:score:update`. |
| `game:score:update` | `customer:{userId}` | `{ sessionId, score, timestamp }` | Real‑time score update on the client UI. |
| `reward:updated` | `customer:{userId}` | `{ newPoints, totalPoints, newReward }` | Notify the client that the reward balance changed. |

## Reward Calculation (BullMQ worker)
- **Job payload**: `{ userId, sessionId, gameType, score, durationMs? }`
- **Point formula (example)**:
  - Base points for completing a game: 10
  - Win bonus: +5 (if the game has a win condition and the player won)
  - Time bonus: `Math.floor(durationMs / 60000) * 1` point per minute (capped at 3)
  - Wrong penalties (for trivia/word‑scramble): –1 per incorrect answer
- The worker updates `user.points` in PostgreSQL, inserts a new `Reward` row (`type: "game"`), and emits `reward:updated` via Socket.IO.

## Adding a New Game
1. **Create the UI** – a React component (using `<canvas>` or SVG) in `src/web/components/games/`. Expose a `startGame(gameType)` function and an `emitMove(action)` function.
2. **Extend API routes** – add `POST /games/start` handling for the new `gameType`; if needed, add `POST /games/move`.
3. **Update Redis key schema** – optionally add fields like `level`, `hintCount` to `game:{sessionId}`.
4. **Modify the BullMQ worker** – recognise the new `gameType` and apply the appropriate point formula.
5. **Localization (optional)** – add rule strings in `src/web/locales/` and fetch them based on the user’s locale.
6. **Test** – write Jest tests that simulate a game session, move submission, and reward job enqueue.

## Security Notes
- Validate that the `sessionId` belongs to the authenticated user before accepting any move or submission.
- Rate‑limit move events to prevent abuse (e.g., max 10 moves per second).
- Keep all game‑state data in Redis; never trust client‑side scores.

---
*End of Game Integration Guide.*