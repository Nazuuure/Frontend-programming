import type { Presentation } from './types.js';

let currentPresentation: Presentation | null = null;
const past: Presentation[] = [];
const future: Presentation[] = [];
const handlers = new Set<() => void>();

function setInitialState(presentation: Presentation): void {
    currentPresentation = presentation;
    past.length = 0;
    future.length = 0;
    notifyChange();
}

function getState(): Presentation | null {
    return currentPresentation;
}

function notifyChange() {
    handlers.forEach((handler) => handler());
}

function addEditorChangeHandler(handler: () => void) {
    handlers.add(handler);
    return () => {
        handlers.delete(handler);
    };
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
    if (!currentPresentation) return;
    const previous = past.pop();
    if (!previous) return;
    future.push(currentPresentation);
    currentPresentation = previous;
    notifyChange();
}

export function redo() {
    if (!currentPresentation) return;
    const next = future.pop();
    if (!next) return;
    past.push(currentPresentation);
    currentPresentation = next;
    notifyChange();
}

function dispatch<P extends unknown[]>(
    modifier: (model: Presentation, ...args: P) => Presentation,
    ...args: P
): void {
    if (!currentPresentation) {
        console.error('State is not initialized! Call setInitialState first.');
        return;
    }

    const next = modifier(currentPresentation, ...args);
    if (next === currentPresentation) return;
    past.push(currentPresentation);
    future.length = 0;
    currentPresentation = next;
    notifyChange();
}

let isPreviewMode = false;

function setPreviewMode(mode: boolean): void {
    isPreviewMode = mode;
    notifyChange();
}

function getPreviewMode(): boolean {
    return isPreviewMode;
}

export { addEditorChangeHandler, dispatch, getPreviewMode, getState, setInitialState, setPreviewMode };
