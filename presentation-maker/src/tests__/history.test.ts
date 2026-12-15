import { beforeEach, expect, test, vi } from 'vitest';
import { store } from '../store/index.js';
import { createPresentation } from '../functions/presentation.js';
import { undo, redo, clearHistory } from '../store/slices/historySlice.js';
import { setPresentation, addSlide, setPreviewMode, updatePresentationName } from '../store/slices/presentationSlice.js';
import { getPresentation, getCanUndo, getCanRedo } from '../store/slices/selectors.js';

const { dispatch, subscribe } = store;
const getState = () => getPresentation(store.getState());
const getHistoryState = () => ({
  canUndo: getCanUndo(store.getState()),
  canRedo: getCanRedo(store.getState()),
});

beforeEach(() => { dispatch(setPresentation(createPresentation('A'))); });

test('undo and redo restore snapshots in order and stop at the ends', () => {
  const initial = getState();
  dispatch(undo());
  expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
  dispatch(updatePresentationName('B'));
  dispatch(addSlide());
  const final = getState();
  dispatch(undo());
  expect(getState()?.name).toBe('B');
  expect(getState()?.slides).toHaveLength(1);
  expect(getHistoryState()).toEqual({ canUndo: true, canRedo: true });
  dispatch(undo());
  expect(getState()).toBe(initial);
  dispatch(redo());
  expect(getState()?.name).toBe('B');
  dispatch(redo());
  dispatch(redo());
  expect(getState()).toBe(final);
  expect(getHistoryState()).toEqual({ canUndo: true, canRedo: false });
});

test('a new change after undo clears redo, preview does not', () => {
  dispatch(addSlide());
  dispatch(undo());
  dispatch(setPreviewMode(true));
  dispatch(setPreviewMode(false));
  expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
  dispatch(updatePresentationName('C'));
  dispatch(redo());
  expect(getState()?.name).toBe('C');
  expect(getState()?.slides).toHaveLength(1);
  expect(getHistoryState().canRedo).toBe(false);
});

test('loading a presentation clears both stacks', () => {
  dispatch(addSlide());
  dispatch(addSlide());
  dispatch(undo());
  dispatch(setPresentation(createPresentation('New')));
  expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
});

test('subscribers can be removed independently', () => {
  const render = vi.fn();
  const sync = vi.fn();
  const unsubscribeRender = subscribe(render);
  const unsubscribeSync = subscribe(sync);
  dispatch(addSlide());
  unsubscribeSync();
  dispatch(undo());
  dispatch(redo());
  unsubscribeRender();
  expect(render).toHaveBeenCalledTimes(3);
  expect(sync).toHaveBeenCalledTimes(1);
});

test('clearHistory keeps the current document and discards both directions', () => {
  dispatch(addSlide());
  dispatch(updatePresentationName('Changed'));
  dispatch(undo());
  const current = getState();
  dispatch(clearHistory());
  expect(store.getState().history).toEqual({ past: [], future: [] });
  dispatch(undo());
  dispatch(redo());
  expect(getState()).toBe(current);
});
