import type { Presentation, Slide } from './types.js';

let currentPresentation: Presentation | null = null;
let currentSlide: Slide | null = null;

function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
  currentSlide = presentation.slides[0];
}

function getState(): Presentation | null {
  return currentPresentation;
}

let editorChangeHandler: (() => void) | null = null;

function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

let Params: any = null;

function dispatch(modifier: Modifier, params: any = null): void {
  if (!currentPresentation) {
    console.error('State is not initialized! Call setInitialState first.');
    return;
  }

  Params = params;
  currentPresentation = modifier(currentPresentation, params);

  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

let isPreviewMode = false;

function setPreviewMode(mode: boolean): void {
  isPreviewMode = mode;
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

function getPreviewMode(): boolean {
  return isPreviewMode;
}

export { setInitialState, getState, dispatch, addEditorChangeHandler, setPreviewMode, getPreviewMode };