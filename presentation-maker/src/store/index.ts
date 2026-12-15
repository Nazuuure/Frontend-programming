import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import presentationReducer, { setPresentation } from './slices/presentationSlice.js';
import historyReducer, {
  clearHistory, pushHistory, undo, redo, stepBack, stepForward,
} from './slices/historySlice.js';

const combined = combineReducers({
  presentation: presentationReducer,
  history: historyReducer,
});

export type RootState = ReturnType<typeof combined>;

// Документ и история обновляются за один dispatch, без промежуточного рендера.
export function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  if (!state) return combined(undefined, action);
  const { presentation, activeSlideId } = state.presentation;
  const { past, future } = state.history;

  if (undo.match(action) || redo.match(action)) {
    const backwards = undo.match(action);
    const target = backwards ? past[past.length - 1] : future[future.length - 1];
    if (!presentation || !target) return state;

    const current = { presentation, activeSlideId };
    return {
      presentation: { ...state.presentation, ...target, selectedObjectIds: [] },
      history: historyReducer(state.history, backwards ? stepBack(current) : stepForward(current)),
    };
  }

  const next = combined(state, action);
  if (setPresentation.match(action)) {
    return { ...next, history: historyReducer(state.history, clearHistory()) };
  }
  // Выбор объектов, навигация и предпросмотр не меняют сам документ.
  if (!presentation || next.presentation.presentation === presentation) return next;
  return {
    ...next,
    history: historyReducer(state.history, pushHistory({ presentation, activeSlideId })),
  };
}

export const store = configureStore({ reducer: rootReducer });
export type AppDispatch = typeof store.dispatch;
