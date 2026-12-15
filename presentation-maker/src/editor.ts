import type { Presentation } from './types.js';
import { store } from './store/index.js';
import { applyEditorChange, setPresentation, setPreviewMode as changePreview } from './store/slices/presentationSlice.js';

// До переноса истории в Redux сохраняем здесь только снимки для отмены и повтора.
const past: Presentation[] = [];
const future: Presentation[] = [];
const handlers = new Set<() => void>();

function setInitialState(presentation: Presentation): void {
  past.length = 0;
  future.length = 0;
  store.dispatch(setPresentation(presentation));
  notifyChange();
}

function getState(): Presentation | null {
  return store.getState().presentation.presentation;
}

function notifyChange() {
  handlers.forEach(handler => handler());
}

function addEditorChangeHandler(handler: () => void) {
  handlers.add(handler);
  return () => { handlers.delete(handler); };
}

export function getCanUndo() {
  return past.length > 0;
}

export function getCanRedo() {
  return future.length > 0;
}

export function getHistoryState() {
  return { canUndo: getCanUndo(), canRedo: getCanRedo() };
}

export function undo() {
  const currentPresentation = getState();
  if (!currentPresentation) return;
  const previous = past.pop();
  if (!previous) return;
  future.push(currentPresentation);
  store.dispatch(applyEditorChange(previous));
  notifyChange();
}

export function redo() {
  const currentPresentation = getState();
  if (!currentPresentation) return;
  const next = future.pop();
  if (!next) return;
  past.push(currentPresentation);
  store.dispatch(applyEditorChange(next));
  notifyChange();
}

function dispatch<P extends unknown[]>(modifier: (model: Presentation, ...args: P) => Presentation, ...args: P): void {
  const currentPresentation = getState();
  if (!currentPresentation) {
    console.error('State is not initialized! Call setInitialState first.');
    return;
  }

  const next = modifier(currentPresentation, ...args);
  if (next === currentPresentation) return;
  past.push(currentPresentation);
  future.length = 0;
  store.dispatch(applyEditorChange(next));
  notifyChange();
}

function setPreviewMode(mode: boolean): void {
  store.dispatch(changePreview(mode));
}

function getPreviewMode(): boolean {
  return store.getState().presentation.isPreviewMode;
}

export { addEditorChangeHandler, dispatch, getPreviewMode, getState, setInitialState, setPreviewMode }
