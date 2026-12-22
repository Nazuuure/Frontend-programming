import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { presentationError } from '../../functions/presentationError.js';
import { createThumbnail } from '../../functions/renderSlide.js';
import {
    deletePresentation,
    getPresentation,
    getPresentations,
    savePresentation,
} from '../../services/presentation.js';
import { uploadThumbnail } from '../../services/storage.js';
import type { Presentation, PresentationInfo } from '../../types.js';

const options = { serializeError: (error: unknown) => ({ message: presentationError(error) }) };

export const fetchPresentations = createAsyncThunk('server/list', () => getPresentations(), options);
export const fetchPresentation = createAsyncThunk(
    'server/open',
    (id: string) => getPresentation(id),
    options,
);
export const removePresentationAsync = createAsyncThunk(
    'server/remove',
    (id: string) => deletePresentation(id),
    options,
);

async function persist(presentation: Presentation, serverId: string | null) {
    const id = await savePresentation(presentation, serverId);
    const firstSlide = presentation.slides[0];
    if (firstSlide) {
        try {
            await uploadThumbnail(id, await createThumbnail(firstSlide));
        } catch {
            return { id, thumbnailFailed: true };
        }
    }
    return { id, thumbnailFailed: false };
}

export const createPresentationAsync = createAsyncThunk(
    'server/create',
    (presentation: Presentation) => persist(presentation, null),
    options,
);

export const savePresentationAsync = createAsyncThunk(
    'server/save',
    ({ presentation, id }: { presentation: Presentation; id: string }) => persist(presentation, id),
    options,
);

type ServerState = {
    items: PresentationInfo[];
    status: 'idle' | 'loading' | 'saving' | 'error';
    error: string | null;
};

const initialState: ServerState = { items: [], status: 'idle', error: null };
const requests = [
    fetchPresentations,
    fetchPresentation,
    removePresentationAsync,
    createPresentationAsync,
    savePresentationAsync,
] as const;

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPresentations.fulfilled, (state, action) => {
                state.items = action.payload;
            })
            .addCase(removePresentationAsync.fulfilled, (state, action) => {
                state.items = state.items.filter((item) => item.id !== action.meta.arg);
            })
            .addMatcher(isPending(...requests), (state, action) => {
                const saving =
                    createPresentationAsync.pending.match(action) ||
                    savePresentationAsync.pending.match(action);
                state.status = saving ? 'saving' : 'loading';
                state.error = null;
            })
            .addMatcher(isFulfilled(...requests), (state) => {
                state.status = 'idle';
            })
            .addMatcher(isRejected(...requests), (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Ошибка запроса';
            });
    },
});

export default serverSlice.reducer;
