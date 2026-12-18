import type { PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../types/presentation.js';

function createSlideReducer<Payload extends { slideId: string }>(
    updatePresentation: (presentation: Presentation, payload: Payload) => Presentation,
) {
    return <State extends { presentation: Presentation | null }>(
        state: State,
        { payload }: PayloadAction<Payload>,
    ): State => {
        const { presentation } = state;
        if (!presentation?.slides.some((slide) => slide.id === payload.slideId)) return state;

        const updated = updatePresentation(presentation, payload);
        return updated === presentation ? state : { ...state, presentation: updated };
    };
}

export { createSlideReducer };
