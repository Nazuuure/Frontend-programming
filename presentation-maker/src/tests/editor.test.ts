import { beforeEach, expect, test, vi } from 'vitest';
import {
    addEditorChangeHandler,
    dispatch,
    getHistoryState,
    getPreviewMode,
    getState,
    redo,
    setInitialState,
    setPreviewMode,
    undo,
} from '../editor.js';
import { createPresentation, updatePresentationName } from '../functions/presentation.js';
import { addSlide } from '../functions/slide.js';
import { store } from '../store/index.js';
import { setPreviewMode as changePreviewMode } from '../store/slices/presentationSlice.js';

beforeEach(() => setInitialState(createPresentation('A', 'presentation')));

test('undo and redo restore snapshots in order and stop at the ends', () => {
    const initial = getState();
    undo();
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
    dispatch(updatePresentationName, 'B');
    dispatch(addSlide, 'slide-1');
    const final = getState();
    undo();
    expect(getState()?.name).toBe('B');
    expect(getState()?.slides).toHaveLength(1);
    expect(getHistoryState()).toEqual({ canUndo: true, canRedo: true });
    undo();
    expect(getState()).toBe(initial);
    redo();
    expect(getState()?.name).toBe('B');
    redo();
    redo();
    expect(getState()).toBe(final);
    expect(getHistoryState()).toEqual({ canUndo: true, canRedo: false });
});

test('a new change after undo clears redo, preview does not', () => {
    dispatch(addSlide, 'slide-2');
    undo();
    setPreviewMode(true);
    setPreviewMode(false);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    dispatch(updatePresentationName, 'C');
    redo();
    expect(getState()?.name).toBe('C');
    expect(getState()?.slides).toHaveLength(1);
    expect(getHistoryState().canRedo).toBe(false);
});

test('loading a presentation clears both stacks', () => {
    dispatch(addSlide, 'slide-3');
    dispatch(addSlide, 'slide-4');
    undo();
    setInitialState(createPresentation('New', 'presentation'));
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
});

test('subscribers can be removed independently', () => {
    const render = vi.fn();
    const sync = vi.fn();
    const unsubscribeRender = addEditorChangeHandler(render);
    const unsubscribeSync = addEditorChangeHandler(sync);
    dispatch(addSlide, 'slide-5');
    unsubscribeSync();
    undo();
    redo();
    unsubscribeRender();
    expect(render).toHaveBeenCalledTimes(3);
    expect(sync).toHaveBeenCalledTimes(1);
});

test('editor commands and Redux actions share the presentation and preview state', () => {
    const original = store.getState().presentation.presentation;
    setPreviewMode(true);
    dispatch(addSlide, 'slide-6');

    const updated = store.getState().presentation;
    expect(updated.presentation?.slides.map((slide) => slide.id)).toEqual(['presentation-1', 'slide-6']);
    expect(updated.isPreviewMode).toBe(true);

    store.dispatch(changePreviewMode(false));
    expect(getPreviewMode()).toBe(false);
    undo();
    expect(store.getState().presentation.presentation).toBe(original);
    redo();
    expect(store.getState().presentation.presentation).toBe(updated.presentation);
});
