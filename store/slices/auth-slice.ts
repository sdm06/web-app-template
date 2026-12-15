import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { demoUser, isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/client';
import { type AppUser, mapSupabaseUser } from '@/types/user';

export interface AuthState {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
}

export const demoAppUser: AppUser = {
  id: demoUser.id,
  email: demoUser.email,
  fullName: demoUser.fullName,
  avatarUrl: demoUser.avatarUrl,
  role: demoUser.role,
};

const initialState: AuthState = {
  user: isDemoMode ? demoAppUser : null,
  loading: !isDemoMode,
  error: null,
};

export const refreshUser = createAsyncThunk<AppUser | null, void, { rejectValue: string }>(
  'auth/refreshUser',
  async (_, { rejectWithValue }) => {
    if (isDemoMode) {
      return demoAppUser;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        return rejectWithValue(error.message);
      }

      return user ? mapSupabaseUser(user) : null;
    } catch (cause) {
      return rejectWithValue(cause instanceof Error ? cause.message : 'Failed to load user');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AppUser | null>) {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    resetAuth() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(refreshUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(refreshUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Failed to load user';
      });
  },
});

export const { clearAuthError, resetAuth, setUser } = authSlice.actions;
export default authSlice.reducer;
