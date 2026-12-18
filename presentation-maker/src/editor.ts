import { store } from './store/index.js';
import {
    applyEditorChange,
    setPresentation,
    setPreviewMode as changePreviewMode,
} from './store/slices/presentationSlice.js';
import type { Presentation } from './types.js';

const past: Presentation[] = [];
const future: Presentation[] = [];

function setInitialState(presentation: Presentation): void {
    past.length = 0;
    future.length = 0;
    store.dispatch(setPresentation(presentation));
}

function getState(): Presentation | null {
    return store.getState().presentation.presentation;
}

function addEditorChangeHandler(handler: () => void) {
    return store.subscribe(handler);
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
}

export function redo() {
    const currentPresentation = getState();
    if (!currentPresentation) return;
    const next = future.pop();
    if (!next) return;
    past.push(currentPresentation);
    store.dispatch(applyEditorChange(next));
}

function dispatch<P extends unknown[]>(
    modifier: (model: Presentation, ...args: P) => Presentation,
    ...args: P
): void {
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
}

function setPreviewMode(mode: boolean): void {
    store.dispatch(changePreviewMode(mode));
}

function getPreviewMode(): boolean {
    return store.getState().presentation.isPreviewMode;
}

export { addEditorChangeHandler, dispatch, getPreviewMode, getState, setInitialState, setPreviewMode };
