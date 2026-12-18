import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice.js';

const store = configureStore({
    reducer: {
        presentation: presentationReducer,
    },
});

type RootState = ReturnType<typeof store.getState>;
type AppDispatch = typeof store.dispatch;

export { store };
export type { AppDispatch, RootState };
