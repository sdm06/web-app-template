import { type RenderOptions, render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { type AppStore, makeStore } from '@/store';

interface ExtendedRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  store?: AppStore;
}

/** Render UI with a fresh Redux store, optionally passing a preconfigured one. */
export function renderWithStore(
  ui: ReactElement,
  { store = makeStore(), ...options }: ExtendedRenderOptions = {},
) {
  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>, options),
  };
}
