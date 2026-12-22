import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import serverReducer from './slices/serverSlice.js';
import toastReducer from './slices/toastSlice.js';
import historyReducer, { recordPresentation, stepBackward, stepForward } from './slices/historySlice.js';
import presentationReducer, {
    redoPresentation,
    restorePresentation,
    setPresentation,
    undoPresentation,
} from './slices/presentationSlice.js';

const combinedReducer = combineReducers({
    presentation: presentationReducer,
    history: historyReducer,
    toast: toastReducer,
    server: serverReducer,
});

type RootState = ReturnType<typeof combinedReducer>;

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
    const presentation = state?.presentation.presentation;
    if (!state || !presentation || setPresentation.match(action)) return combinedReducer(state, action);

    const isUndo = undoPresentation.match(action);
    if (isUndo || redoPresentation.match(action)) {
        const snapshots = isUndo ? state.history.past : state.history.future;
        const restored = snapshots[snapshots.length - 1];
        if (!restored) return state;

        const currentSlides = new Set(presentation.slides);
        const changedSlide = restored.slides.find((slide) => !currentSlides.has(slide));
        const activeSlideId = changedSlide?.id ?? state.presentation.activeSlideId;
        return {
            ...state,
            presentation: presentationReducer(
                state.presentation,
                restorePresentation({ presentation: restored, activeSlideId }),
            ),
            history: historyReducer(
                state.history,
                isUndo ? stepBackward(presentation) : stepForward(presentation),
            ),
        };
    }

    const next = combinedReducer(state, action);
    if (next.presentation.presentation === presentation) return next;

    return { ...next, history: historyReducer(next.history, recordPresentation(presentation)) };
}

const store = configureStore({ reducer: rootReducer });

type AppDispatch = typeof store.dispatch;

export { store };
export type { AppDispatch, RootState };
