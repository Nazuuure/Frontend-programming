import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import { setPresentation } from './presentationSlice.js';

type HistoryState = {
    past: Presentation[];
    future: Presentation[];
    lastSaved?: Presentation;
};

const initialState: HistoryState = {
    past: [],
    future: [],
};

const historySlice = createSlice({
    name: 'history',
    initialState,
    reducers: {
        clearHistory() {
            return initialState;
        },
        pushHistory(state, { payload }: PayloadAction<Presentation>) {
            state.lastSaved = payload;
        },
        recordPresentation(state, { payload }: PayloadAction<Presentation>) {
            state.past.push(payload);
            state.future = [];
        },
        stepBackward(state, { payload }: PayloadAction<Presentation>) {
            state.past.pop();
            state.future.push(payload);
        },
        stepForward(state, { payload }: PayloadAction<Presentation>) {
            state.future.pop();
            state.past.push(payload);
        },
    },
    extraReducers: (builder) => {
        builder.addCase(setPresentation, () => initialState);
    },
});

export const { clearHistory, pushHistory, recordPresentation, stepBackward, stepForward } =
    historySlice.actions;
export default historySlice.reducer;
