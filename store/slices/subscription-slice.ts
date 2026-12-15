import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { SubscriptionSummary } from '@/types/subscription';

export interface SubscriptionState {
  subscription: SubscriptionSummary | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubscriptionState = {
  subscription: null,
  loading: true,
  error: null,
};

export const fetchSubscription = createAsyncThunk<
  SubscriptionSummary,
  void,
  { rejectValue: string }
>('subscription/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await fetch('/api/subscription');
    if (!response.ok) {
      throw new Error('Failed to fetch subscription');
    }
    return (await response.json()) as SubscriptionSummary;
  } catch (cause) {
    return rejectWithValue(cause instanceof Error ? cause.message : 'Unknown error');
  }
});

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    clearSubscription() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.subscription = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Unknown error';
      });
  },
});

export const { clearSubscription } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
