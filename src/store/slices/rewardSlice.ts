import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { get } from '@/lib/api';
import type { Reward } from '@/types';

interface RewardState {
  points: number;
  rewards: Reward[];
  lastGain: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: RewardState = { points: 0, rewards: [], lastGain: null, loading: false, error: null };

export const fetchRewards = createAsyncThunk<
  { points: number; rewards: Reward[] },
  string
>('reward/fetch', async (userId, { signal }) => {
  return get<{ points: number; rewards: Reward[] }>(`/rewards/${userId}`, signal);
});

const rewardSlice = createSlice({
  name: 'reward',
  initialState,
  reducers: {
    applyRewardUpdate(
      state,
      action: PayloadAction<{ newPoints: number; totalPoints: number; newReward?: Reward }>,
    ) {
      state.points = action.payload.totalPoints;
      state.lastGain = action.payload.newPoints;
      if (action.payload.newReward) state.rewards.unshift(action.payload.newReward);
    },
    clearLastGain(state) {
      state.lastGain = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRewards.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRewards.fulfilled, (state, action) => {
        state.loading = false;
        state.points = action.payload.points;
        state.rewards = action.payload.rewards;
      })
      .addCase(fetchRewards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Rewards unavailable right now';
      });
  },
});

export const { applyRewardUpdate, clearLastGain } = rewardSlice.actions;
export default rewardSlice.reducer;
