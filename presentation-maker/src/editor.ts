import type { Presentation } from './types.js'

let currentPresentation: Presentation | null = null;

function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
}

function getState(): Presentation | null {
  return currentPresentation;
}

let editorChangeHandler: (() => void) | null = null;

function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

function dispatch<P extends unknown[]>(modifier: (model: Presentation, ...args: P) => Presentation, ...args: P): void {
  if (!currentPresentation) {
    console.error('State is not initialized! Call setInitialState first.');
    return;
  }

  currentPresentation = modifier(currentPresentation, ...args);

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

export { addEditorChangeHandler, dispatch, getPreviewMode, getState, setInitialState, setPreviewMode }
