import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import menu from './slices/menuSlice';
import order from './slices/orderSlice';
import game from './slices/gameSlice';
import reward from './slices/rewardSlice';
import ui from './slices/uiSlice';

export const store = configureStore({
  reducer: { auth, menu, order, game, reward, ui },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
