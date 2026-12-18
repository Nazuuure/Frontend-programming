import { configureStore } from '@reduxjs/toolkit';
import { editorHistory } from '../editor.js';
import presentationReducer from './slices/presentationSlice.js';

const store = configureStore({
    reducer: {
        presentation: presentationReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(editorHistory),
});

type RootState = ReturnType<typeof store.getState>;
type AppDispatch = typeof store.dispatch;

export { store };
export type { AppDispatch, RootState };
