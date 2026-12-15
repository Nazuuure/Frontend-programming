import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types.js';

export interface Snapshot {
  presentation: Presentation;
  activeSlideId: string | null;
}

export interface HistoryState {
  past: Snapshot[];
  future: Snapshot[];
}

const initialState: HistoryState = { past: [], future: [] };

// Компоненты запрашивают переход, а корневой редьюсер передаёт текущий снимок.
export const undo = createAction('history/undo');
export const redo = createAction('history/redo');

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    pushHistory(state, { payload }: PayloadAction<Snapshot>) {
      state.past.push(payload);
      state.future = [];
    },
    stepBack(state, { payload }: PayloadAction<Snapshot>) {
      if (!state.past.length) return;
      state.past.pop();
      state.future.push(payload);
    },
    stepForward(state, { payload }: PayloadAction<Snapshot>) {
      if (!state.future.length) return;
      state.future.pop();
      state.past.push(payload);
    },
    clearHistory: () => initialState,
  },
});

export const { pushHistory, stepBack, stepForward, clearHistory } = historySlice.actions;
export default historySlice.reducer;
