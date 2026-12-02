import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { post } from '@/lib/api';
import type { GameType } from '@/types';

interface GameState {
  sessionId: string | null;
  gameType: GameType;
  score: number;
  starting: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: GameState = {
  sessionId: null,
  gameType: 'tic-tac-toe',
  score: 0,
  starting: false,
  submitting: false,
  error: null,
};

export const startGame = createAsyncThunk<
  { sessionId: string; gameType: GameType },
  { gameType: GameType; tableId: string }
>('game/start', async ({ gameType, tableId }) => {
  const result = await post<{ sessionId: string }>('/games/start', { gameType, tableId });
  return { sessionId: result.sessionId, gameType };
});

export const submitGame = createAsyncThunk<
  void,
  { sessionId: string; gameType: GameType; score: number; won?: boolean; wrongAnswers?: number }
>('game/submit', async (payload) => {
  await post('/games/submit', payload);
});

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setScore(state, action: PayloadAction<number>) {
      state.score = action.payload;
    },
    setSession(state, action: PayloadAction<{ sessionId: string; gameType: GameType }>) {
      state.sessionId = action.payload.sessionId;
      state.gameType = action.payload.gameType;
      state.score = 0;
    },
    resetGame(state) {
      state.sessionId = null;
      state.score = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startGame.pending, (state) => {
        state.starting = true;
        state.error = null;
      })
      .addCase(startGame.fulfilled, (state, action) => {
        state.starting = false;
        state.sessionId = action.payload.sessionId;
        state.gameType = action.payload.gameType;
        state.score = 0;
      })
      .addCase(startGame.rejected, (state, action) => {
        state.starting = false;
        state.error = action.error.message ?? 'Could not start game';
      })
      .addCase(submitGame.pending, (state) => {
        state.submitting = true;
      })
      .addCase(submitGame.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(submitGame.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.error.message ?? 'Could not submit score';
      });
  },
});

export const { setScore, setSession, resetGame } = gameSlice.actions;
export default gameSlice.reducer;
