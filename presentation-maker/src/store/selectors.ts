import type { RootState } from './index.js';

export function selectServer(state: RootState) {
    return state.server;
}

function selectPresentation(state: RootState) {
    return state.presentation.presentation;
}

function selectActiveSlide(state: RootState) {
    return selectPresentation(state)?.slides.find((slide) => slide.id === state.presentation.activeSlideId);
}

function selectSelectedObjectIds(state: RootState) {
    return state.presentation.selectedObjectIds;
}

function selectIsPreviewMode(state: RootState) {
    return state.presentation.isPreviewMode;
}

export function selectLastSaved(state: RootState) {
    return state.history.lastSaved;
}

function selectCanUndo(state: RootState) {
    return state.history.past.length > 0;
}

function selectCanRedo(state: RootState) {
    return state.history.future.length > 0;
}

export {
    selectPresentation,
    selectActiveSlide,
    selectSelectedObjectIds,
    selectIsPreviewMode,
    selectCanUndo,
    selectCanRedo,
};
