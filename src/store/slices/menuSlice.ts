import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { get } from '@/lib/api';
import type { MenuItem } from '@/types';

interface MenuState {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
}

const initialState: MenuState = { items: [], loading: false, error: null };

export const fetchMenu = createAsyncThunk<MenuItem[], string>('menu/fetch', async (tableId, { signal }) => {
  const data = await get<{ items?: MenuItem[] } | MenuItem[]>(`/menu/${tableId}`, signal);
  return Array.isArray(data) ? data : (data.items ?? []);
});

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Menu unavailable right now';
      });
  },
});

export default menuSlice.reducer;
