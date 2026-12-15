import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/auth-slice';
import subscriptionReducer from './slices/subscription-slice';

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      subscription: subscriptionReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
