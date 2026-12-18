import { beforeEach, expect, test } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import { store } from '../store/index.js';
import {
    addSlide,
    addTextObject,
    redoPresentation,
    selectObject,
    setActiveSlide,
    setPresentation,
    setPreviewMode,
    undoPresentation,
    updatePresentationName,
} from '../store/slices/presentationSlice.js';

const { dispatch, getState } = store;

beforeEach(() => dispatch(setPresentation(createPresentation('A', 'presentation'))));

test('undo and redo restore snapshots in order and stop at the ends', () => {
    const initial = getState().presentation.presentation;
    dispatch(undoPresentation());
    expect(getState().presentation).toMatchObject({ canUndo: false, canRedo: false });
    dispatch(updatePresentationName('B'));
    dispatch(addSlide('slide-1'));
    const final = getState().presentation.presentation;

    dispatch(undoPresentation());
    expect(getState().presentation).toMatchObject({
        presentation: { name: 'B', slides: [{ id: 'presentation-1' }] },
        canUndo: true,
        canRedo: true,
    });
    dispatch(undoPresentation());
    expect(getState().presentation.presentation).toBe(initial);
    dispatch(redoPresentation());
    expect(getState().presentation.presentation?.name).toBe('B');
    dispatch(redoPresentation());
    dispatch(redoPresentation());
    expect(getState().presentation.presentation).toBe(final);
    expect(getState().presentation).toMatchObject({ canUndo: true, canRedo: false });
});

test('a new edit clears redo after undo, while opening and closing preview preserves it', () => {
    dispatch(addSlide('slide-2'));
    dispatch(undoPresentation());
    dispatch(setPreviewMode(true));
    dispatch(setPreviewMode(false));
    expect(getState().presentation).toMatchObject({ canUndo: false, canRedo: true });

    dispatch(updatePresentationName('C'));
    dispatch(redoPresentation());
    expect(getState().presentation).toMatchObject({
        presentation: { name: 'C', slides: [{ id: 'presentation-1' }] },
        canRedo: false,
    });
});

test('loading a presentation clears both stacks', () => {
    dispatch(addSlide('slide-3'));
    dispatch(addSlide('slide-4'));
    dispatch(undoPresentation());
    dispatch(setPresentation(createPresentation('New', 'presentation')));
    dispatch(undoPresentation());
    dispatch(redoPresentation());
    expect(getState().presentation).toMatchObject({
        presentation: { name: 'New', slides: [{ id: 'presentation-1' }] },
        canUndo: false,
        canRedo: false,
    });
});

test('undo skips navigation and selection and clears IDs of objects it removes', () => {
    dispatch(addSlide('slide-5'));
    dispatch(addTextObject({ slideId: 'slide-5', objectId: 'text' }));
    dispatch(selectObject('text'));
    expect(getState().presentation.selectedObjectIds).toEqual(['text']);
    dispatch(setActiveSlide('presentation-1'));
    dispatch(setActiveSlide('slide-5'));
    dispatch(selectObject('text'));

    dispatch(undoPresentation());
    expect(getState().presentation).toMatchObject({
        activeSlideId: 'slide-5',
        selectedObjectIds: [],
        presentation: { slides: [{ id: 'presentation-1' }, { id: 'slide-5', objects: [] }] },
    });
});

test('redo switches to the restored slide and preserves preview mode', () => {
    dispatch(addSlide('slide-6'));
    dispatch(undoPresentation());
    dispatch(setPreviewMode(true));
    dispatch(redoPresentation());
    expect(getState().presentation).toMatchObject({
        activeSlideId: 'slide-6',
        isPreviewMode: true,
        canUndo: true,
        canRedo: false,
    });
});
