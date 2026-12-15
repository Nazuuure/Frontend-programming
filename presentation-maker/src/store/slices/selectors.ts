import type { RootState } from '../index.js';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getActiveSlide = (state: RootState) =>
  getPresentation(state)?.slides.find(slide => slide.id === state.presentation.activeSlideId) ?? null;
export const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;
export const getCanUndo = (state: RootState) => state.history.past.length > 0;
export const getCanRedo = (state: RootState) => state.history.future.length > 0;
