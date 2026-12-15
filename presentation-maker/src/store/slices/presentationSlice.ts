import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation, SlideObject } from '../../types.js';
import { updatePresentationName as rename } from '../../functions/presentation.js';
import * as slides from '../../functions/slide.js';
import * as objects from '../../functions/objects.js';
import * as edit from '../../functions/dispatchFunctions.js';

export interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  selectedObjectIds: string[];
  isPreviewMode: boolean;
}

const initialState: PresentationState = {
  presentation: null,
  activeSlideId: null,
  selectedObjectIds: [],
  isPreviewMode: false,
};

function selectSlide(state: PresentationState, id: string | null) {
  state.activeSlideId = id;
  state.selectedObjectIds = [];
}

// Адаптируем модификаторы из первой лабораторной к формату Redux.
function applyModifier<P extends { slideId: string }>(
  modify: (presentation: Presentation, params: P) => Presentation,
) {
  return (state: PresentationState, { payload }: PayloadAction<P>) => {
    if (!state.presentation?.slides.some(slide => slide.id === payload.slideId)) return;
    state.presentation = modify(state.presentation, payload);
  };
}

type ObjectTarget = { slideId: string; objectId: string };
type NewObject = { slideId: string; object: SlideObject };

function insertObject(state: PresentationState, { payload }: PayloadAction<NewObject>) {
  const slide = state.presentation?.slides.find(s => s.id === payload.slideId);
  slide?.objects.push(payload.object);
}

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    setPresentation(_, { payload }: PayloadAction<Presentation>) {
      return { ...initialState, presentation: payload, activeSlideId: payload.slides[0]?.id ?? null };
    },

    setActiveSlide(state, { payload }: PayloadAction<string>) {
      if (state.presentation?.slides.some(slide => slide.id === payload)) {
        selectSlide(state, payload);
      }
    },
    selectObject(state, { payload }: PayloadAction<string>) {
      const active = state.presentation?.slides.find(slide => slide.id === state.activeSlideId);
      if (active?.objects.some(object => object.id === payload)) {
        state.selectedObjectIds = [payload];
      }
    },
    toggleSelectObject(state, { payload }: PayloadAction<string>) {
      const active = state.presentation?.slides.find(slide => slide.id === state.activeSlideId);
      if (!active?.objects.some(object => object.id === payload)) return;
      const index = state.selectedObjectIds.indexOf(payload);
      if (index === -1) state.selectedObjectIds.push(payload);
      else state.selectedObjectIds.splice(index, 1);
    },
    clearSelection(state) {
      state.selectedObjectIds = [];
    },
    setPreviewMode(state, action: PayloadAction<boolean>) {
      state.isPreviewMode = action.payload;
    },

    updatePresentationName(state, { payload }: PayloadAction<string>) {
      if (state.presentation) state.presentation = rename(state.presentation, payload);
    },

    addSlide: {
      prepare() {
        return { payload: slides.generateSlideId('slide') };
      },
      reducer(state, { payload }: PayloadAction<string>) {
        if (!state.presentation) return;
        const id = state.presentation.id + '-' + payload;
        state.presentation.slides.push({ id, objects: [] });
        selectSlide(state, id);
      },
    },
    duplicateSlide: {
      prepare({ slideId }: { slideId: string }) {
        return { payload: { slideId, copyId: slides.generateSlideId(slideId) } };
      },
      reducer(state, { payload }: PayloadAction<{ slideId: string; copyId: string }>) {
        if (!state.presentation) return;
        const list = state.presentation.slides;
        const index = list.findIndex(slide => slide.id === payload.slideId);
        if (index < 0) return;
        list.splice(index + 1, 0, { ...list[index], id: payload.copyId });
        selectSlide(state, payload.copyId);
      },
    },
    moveSlide(state, { payload }: PayloadAction<{ slideId: string; newIndex: number }>) {
      if (!state.presentation) return;
      state.presentation = slides.moveSlide(state.presentation, payload.slideId, payload.newIndex);
    },
    removeSlides(state, { payload }: PayloadAction<{ slideIds: string[] }>) {
      if (!state.presentation) return;
      const list = state.presentation.slides;
      const index = list.findIndex(slide => slide.id === state.activeSlideId);
      const removed = new Set(payload.slideIds);
      if (!list.some(slide => removed.has(slide.id))) return;
      if (index >= 0 && removed.has(list[index].id)) {
        const next = list.slice(index + 1).find(slide => !removed.has(slide.id));
        const previous = list.slice(0, index).reverse().find(slide => !removed.has(slide.id));
        selectSlide(state, next?.id ?? previous?.id ?? null);
      }
      state.presentation = slides.removeSlides(state.presentation, payload.slideIds);
    },

    addTextObject: {
      prepare({ slideId, options }: Parameters<typeof edit.dispatchAddTextObject>[1]) {
        const slide = objects.addTextObject({ id: slideId, objects: [] }, options);
        return { payload: { slideId, object: slide.objects[0] } };
      },
      reducer: insertObject,
    },
    addImageObject: {
      prepare({ slideId, imageUrl, size, coordinates }: Parameters<typeof edit.dispatchAddImageObject>[1]) {
        const slide = objects.addImageObject({ id: slideId, objects: [] }, imageUrl, size, coordinates);
        return { payload: { slideId, object: slide.objects[0] } };
      },
      reducer: insertObject,
    },
    removeSelectedObjects(state) {
      const slide = state.presentation?.slides.find(s => s.id === state.activeSlideId);
      if (!slide || !state.selectedObjectIds.length) return;
      const selected = new Set(state.selectedObjectIds);
      slide.objects = slide.objects.filter(object => !selected.has(object.id));
      state.selectedObjectIds = [];
    },
    moveObjects(state, { payload }: PayloadAction<{
      slideId: string;
      objectIds: string[];
      delta: { x: number; y: number };
    }>) {
      const slide = state.presentation?.slides.find(s => s.id === payload.slideId);
      if (!slide) return;
      const ids = new Set(payload.objectIds);
      for (const object of slide.objects) {
        if (!ids.has(object.id)) continue;
        object.x += payload.delta.x;
        object.y += payload.delta.y;
      }
    },
    removeObject(state, { payload }: PayloadAction<ObjectTarget>) {
      if (!state.presentation) return;
      state.presentation = edit.dispatchRemoveObject(state.presentation, payload);
      if (payload.slideId === state.activeSlideId) {
        state.selectedObjectIds = state.selectedObjectIds.filter(id => id !== payload.objectId);
      }
    },
    updateTextObjectContent(state, { payload }: PayloadAction<ObjectTarget & { content: string }>) {
      const slide = state.presentation?.slides.find(s => s.id === payload.slideId);
      const object = slide?.objects.find(o => o.id === payload.objectId);
      if (object?.type === 'text') object.content = payload.content;
    },
    moveObject: applyModifier(edit.dispatchMoveObject),
    resizeObject: applyModifier(edit.dispatchResizeObject),
    updateTextObjectStyle: applyModifier(edit.dispatchUpdateTextObjectStyle),
    setSlideBackgroundColor: applyModifier(edit.dispatchSetSlideBackgroundColor),
    setSlideBackgroundImage: applyModifier(edit.dispatchSetSlideBackgroundImage),
    setSlideBackgroundGradient: applyModifier(edit.dispatchSetSlideBackgroundGradient),
    clearSlideBackground: applyModifier(edit.dispatchClearSlideBackground),
  },
});

export const {
  setPresentation, setActiveSlide, selectObject, toggleSelectObject, clearSelection,
  removeSelectedObjects, moveObjects,
  setPreviewMode, updatePresentationName,
  addSlide, duplicateSlide, moveSlide, removeSlides,
  addTextObject, addImageObject, removeObject, moveObject, resizeObject,
  updateTextObjectContent, updateTextObjectStyle, setSlideBackgroundColor,
  setSlideBackgroundImage, setSlideBackgroundGradient, clearSlideBackground,
} = presentationSlice.actions;

export default presentationSlice.reducer;
