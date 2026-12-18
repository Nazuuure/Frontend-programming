import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createSlideReducer } from '../../functions/createSlideReducer.js';
import {
    dispatchAddImageObject,
    dispatchAddTextObject,
    dispatchClearSlideBackground,
    dispatchMoveObject,
    dispatchMoveObjects,
    dispatchRemoveObject,
    dispatchRemoveObjects,
    dispatchResizeObject,
    dispatchSetSlideBackgroundColor,
    dispatchSetSlideBackgroundGradient,
    dispatchSetSlideBackgroundImage,
    dispatchUpdateTextObjectContent,
    dispatchUpdateTextObjectStyle,
} from '../../functions/dispatchFunctions.js';
import { updatePresentationName as renamePresentation } from '../../functions/presentation.js';
import {
    addSlide as appendSlide,
    duplicateSlide as copySlide,
    moveSlide as reorderSlide,
    removeSlides as deleteSlides,
} from '../../functions/slide.js';
import type { Presentation } from '../../types/presentation.js';

type PresentationState = {
    presentation: Presentation | null;
    activeSlideId: string | null;
    selectedObjectIds: string[];
    canUndo: boolean;
    canRedo: boolean;
    isPreviewMode: boolean;
};

type RestorePresentation = Pick<PresentationState, 'activeSlideId' | 'canUndo' | 'canRedo'> & {
    presentation: Presentation;
};

const undoPresentation = createAction('presentation/undo');
const redoPresentation = createAction('presentation/redo');

const initialState: PresentationState = {
    presentation: null,
    activeSlideId: null,
    selectedObjectIds: [],
    canUndo: false,
    canRedo: false,
    isPreviewMode: false,
};

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        setPresentation(_, { payload }: PayloadAction<Presentation>) {
            return { ...initialState, presentation: payload, activeSlideId: payload.slides[0]?.id ?? null };
        },
        restorePresentation(state, { payload }: PayloadAction<RestorePresentation>) {
            const { presentation, activeSlideId, canUndo, canRedo } = payload;
            const activeSlide =
                presentation.slides.find((slide) => slide.id === activeSlideId) ?? presentation.slides[0];
            const restoredSlideId = activeSlide?.id ?? null;

            if (restoredSlideId !== state.activeSlideId) {
                state.selectedObjectIds = [];
            } else if (activeSlide && state.selectedObjectIds.length) {
                state.selectedObjectIds = state.selectedObjectIds.filter((id) =>
                    activeSlide.objects.some((object) => object.id === id),
                );
            }
            state.presentation = presentation;
            state.activeSlideId = restoredSlideId;
            state.canUndo = canUndo;
            state.canRedo = canRedo;
        },
        setActiveSlide(state, { payload }: PayloadAction<string>) {
            if (state.activeSlideId === payload) return;
            if (!state.presentation?.slides.some((slide) => slide.id === payload)) return;
            state.activeSlideId = payload;
            state.selectedObjectIds = [];
        },
        selectObject(state, { payload }: PayloadAction<string>) {
            const activeSlide = state.presentation?.slides.find((slide) => slide.id === state.activeSlideId);
            if (activeSlide?.objects.some((object) => object.id === payload)) {
                state.selectedObjectIds = [payload];
            }
        },
        toggleSelectObject(state, { payload }: PayloadAction<string>) {
            const activeSlide = state.presentation?.slides.find((slide) => slide.id === state.activeSlideId);
            if (!activeSlide?.objects.some((object) => object.id === payload)) return;

            const selectedIds = state.selectedObjectIds;
            state.selectedObjectIds = selectedIds.includes(payload)
                ? selectedIds.filter((id) => id !== payload)
                : [...selectedIds, payload];
        },
        clearSelection(state) {
            state.selectedObjectIds = [];
        },
        setCanUndo(state, { payload }: PayloadAction<boolean>) {
            state.canUndo = payload;
        },
        setCanRedo(state, { payload }: PayloadAction<boolean>) {
            state.canRedo = payload;
        },
        setPreviewMode(state, { payload }: PayloadAction<boolean>) {
            state.isPreviewMode = payload;
        },
        updatePresentationName(state, { payload }: PayloadAction<string>) {
            if (state.presentation) state.presentation = renamePresentation(state.presentation, payload);
        },
        addSlide(state, { payload }: PayloadAction<string>) {
            const { presentation } = state;
            if (!presentation || presentation.slides.some((slide) => slide.id === payload)) return;

            state.presentation = appendSlide(presentation, payload);
            state.activeSlideId = payload;
            state.selectedObjectIds = [];
        },
        duplicateSlide: createSlideReducer(
            (presentation, { slideId, newId }: { slideId: string; newId: string }) =>
                presentation.slides.some((slide) => slide.id === newId)
                    ? presentation
                    : copySlide(presentation, slideId, newId),
        ),
        moveSlide: createSlideReducer(
            (presentation, { slideId, newIndex }: { slideId: string; newIndex: number }) =>
                reorderSlide(presentation, slideId, newIndex),
        ),
        removeSlides(state, { payload: { slideIds } }: PayloadAction<{ slideIds: string[] }>) {
            const { presentation, activeSlideId } = state;
            if (!presentation) return;

            const updated = deleteSlides(presentation, slideIds);
            if (updated.slides.length === presentation.slides.length) return;

            if (activeSlideId !== null && slideIds.includes(activeSlideId)) {
                const removedIds = new Set(slideIds);
                const activeIndex = presentation.slides.findIndex((slide) => slide.id === activeSlideId);
                const nextSlide = presentation.slides
                    .slice(activeIndex + 1)
                    .find((slide) => !removedIds.has(slide.id));
                state.activeSlideId = nextSlide?.id ?? updated.slides[updated.slides.length - 1]?.id ?? null;
                state.selectedObjectIds = [];
            }
            state.presentation = updated;
        },
        addTextObject: createSlideReducer(dispatchAddTextObject),
        addImageObject: createSlideReducer(dispatchAddImageObject),
        removeObject(state, { payload }: PayloadAction<Parameters<typeof dispatchRemoveObject>[1]>) {
            const { presentation } = state;
            if (!presentation?.slides.some((slide) => slide.id === payload.slideId)) return;

            state.presentation = dispatchRemoveObject(presentation, payload);
            if (state.activeSlideId === payload.slideId) {
                state.selectedObjectIds = state.selectedObjectIds.filter((id) => id !== payload.objectId);
            }
        },
        removeObjects(state, { payload }: PayloadAction<Parameters<typeof dispatchRemoveObjects>[1]>) {
            const { presentation } = state;
            if (!presentation?.slides.some((slide) => slide.id === payload.slideId)) return;

            state.presentation = dispatchRemoveObjects(presentation, payload);
            if (state.activeSlideId === payload.slideId) {
                const removedIds = new Set(payload.objectIds);
                state.selectedObjectIds = state.selectedObjectIds.filter((id) => !removedIds.has(id));
            }
        },
        moveObject: createSlideReducer(dispatchMoveObject),
        moveObjects: createSlideReducer(dispatchMoveObjects),
        resizeObject: createSlideReducer(dispatchResizeObject),
        updateTextObjectContent: createSlideReducer(dispatchUpdateTextObjectContent),
        updateTextObjectStyle: createSlideReducer(dispatchUpdateTextObjectStyle),
        setSlideBackgroundColor: createSlideReducer(dispatchSetSlideBackgroundColor),
        setSlideBackgroundImage: createSlideReducer(dispatchSetSlideBackgroundImage),
        setSlideBackgroundGradient: createSlideReducer(dispatchSetSlideBackgroundGradient),
        clearSlideBackground: createSlideReducer(dispatchClearSlideBackground),
    },
});

export type { PresentationState };
export { undoPresentation, redoPresentation };

export const {
    setPresentation,
    restorePresentation,
    setActiveSlide,
    selectObject,
    toggleSelectObject,
    clearSelection,
    setCanUndo,
    setCanRedo,
    setPreviewMode,
    updatePresentationName,
    addSlide,
    duplicateSlide,
    moveSlide,
    removeSlides,
    addTextObject,
    addImageObject,
    removeObject,
    removeObjects,
    moveObject,
    moveObjects,
    resizeObject,
    updateTextObjectContent,
    updateTextObjectStyle,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
} = presentationSlice.actions;

export default presentationSlice.reducer;
