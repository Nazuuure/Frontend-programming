import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type Toast = { message: string; type: 'success' | 'error' };

const toastSlice = createSlice({
    name: 'toast',
    initialState: null as Toast | null,
    reducers: {
        showToast: (_, action: PayloadAction<Toast>) => action.payload,
        hideToast: () => null,
    },
});

export const { showToast, hideToast } = toastSlice.actions;
export default toastSlice.reducer;
