import type { Middleware } from '@reduxjs/toolkit';
import {
    redoPresentation,
    restorePresentation,
    setCanRedo,
    setCanUndo,
    setPresentation,
    undoPresentation,
    type PresentationState,
} from './store/slices/presentationSlice.js';
import type { Presentation } from './types/presentation.js';

const editorHistory: Middleware<object, { presentation: PresentationState }> =
    ({ dispatch, getState }) =>
    (next) => {
        const past: Presentation[] = [];
        const future: Presentation[] = [];

        return (action) => {
            if (setPresentation.match(action)) {
                past.length = 0;
                future.length = 0;
                return next(action);
            }
            if (restorePresentation.match(action)) return next(action);

            const { presentation, activeSlideId, canUndo, canRedo } = getState().presentation;
            const result = next(action);
            if (!presentation) return result;

            const isUndo = undoPresentation.match(action);
            if (isUndo || redoPresentation.match(action)) {
                const source = isUndo ? past : future;
                const destination = isUndo ? future : past;
                const restored = source.pop();
                if (!restored) return result;

                destination.push(presentation);
                const changedSlide = restored.slides.find((slide) => !presentation.slides.includes(slide));
                dispatch(
                    restorePresentation({
                        presentation: restored,
                        activeSlideId: changedSlide?.id ?? activeSlideId,
                        canUndo: past.length > 0,
                        canRedo: future.length > 0,
                    }),
                );
            } else if (getState().presentation.presentation !== presentation) {
                past.push(presentation);
                future.length = 0;
                if (!canUndo) dispatch(setCanUndo(true));
                if (canRedo) dispatch(setCanRedo(false));
            }
            return result;
        };
    };

export { editorHistory };
