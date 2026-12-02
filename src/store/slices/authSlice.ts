import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { get, post } from '@/lib/api';
import type { AuthUser } from '@/types';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = { user: null, loading: false, error: null };

function normalize(data: Partial<AuthUser>): AuthUser {
  return {
    id: data.id ?? '',
    name: data.name ?? 'Guest',
    email: data.email ?? '',
    role: data.role ?? 'CUSTOMER',
    points: data.points ?? 0,
  };
}

export const signIn = createAsyncThunk<AuthUser, { email: string; password: string }>(
  'auth/signIn',
  async (credentials) => {
    await post('/api/auth/login', credentials);
    return normalize(await get<Partial<AuthUser>>('/api/auth/me'));
  },
);

export const signUp = createAsyncThunk<AuthUser, { name: string; email: string; password: string }>(
  'auth/signUp',
  async (details) => {
    await post('/api/auth/register', details);
    return normalize(await get<Partial<AuthUser>>('/api/auth/me'));
  },
);

export const loadMe = createAsyncThunk<AuthUser | null>('auth/loadMe', async (_, { signal }) => {
  try {
    return normalize(await get<Partial<AuthUser>>('/api/auth/me', signal));
  } catch {
    return null;
  }
});

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await post('/api/auth/logout');
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearUser(state) {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Could not sign in';
      })
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Could not create account';
      })
      .addCase(loadMe.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearUser } = authSlice.actions;
export default authSlice.reducer;
