import { beforeEach, expect, test } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import { clearHistory, pushHistory } from '../store/slices/historySlice.js';
import { store } from '../store/index.js';
import { selectCanRedo, selectCanUndo } from '../store/selectors.js';
import {
    addSlide,
    addTextObject,
    moveSlide,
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
    expect(getState().history).toEqual({ past: [], future: [] });
    dispatch(updatePresentationName('B'));
    const renamed = getState().presentation.presentation;
    dispatch(addSlide('slide-1'));
    const final = getState().presentation.presentation;
    expect(getState().history).toEqual({ past: [initial, renamed], future: [] });

    dispatch(undoPresentation());
    expect(getState().presentation.presentation).toBe(renamed);
    expect(getState().history).toEqual({ past: [initial], future: [final] });
    expect(selectCanUndo(getState())).toBe(true);
    expect(selectCanRedo(getState())).toBe(true);
    dispatch(undoPresentation());
    expect(getState().presentation.presentation).toBe(initial);
    dispatch(redoPresentation());
    expect(getState().presentation.presentation?.name).toBe('B');
    dispatch(redoPresentation());
    dispatch(redoPresentation());
    expect(getState().presentation.presentation).toBe(final);
    expect(selectCanUndo(getState())).toBe(true);
    expect(selectCanRedo(getState())).toBe(false);
});

test('a new edit clears redo after undo, while opening and closing preview preserves it', () => {
    dispatch(addSlide('slide-2'));
    dispatch(undoPresentation());
    dispatch(setPreviewMode(true));
    dispatch(setPreviewMode(false));
    expect(selectCanUndo(getState())).toBe(false);
    expect(selectCanRedo(getState())).toBe(true);

    dispatch(updatePresentationName('C'));
    dispatch(redoPresentation());
    expect(getState().presentation).toMatchObject({
        presentation: { name: 'C', slides: [{ id: 'presentation-1' }] },
    });
    expect(selectCanRedo(getState())).toBe(false);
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
    });
    expect(getState().history).toEqual({ past: [], future: [] });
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
    });
    expect(selectCanUndo(getState())).toBe(true);
    expect(selectCanRedo(getState())).toBe(false);
});

test('moving a slide and undoing it each publish a complete state in one update', () => {
    dispatch(addSlide('second'));
    const before = getState();
    const updates: Array<ReturnType<typeof getState>> = [];
    const unsubscribe = store.subscribe(() => updates.push(getState()));
    try {
        dispatch(moveSlide({ slideId: 'second', newIndex: 0 }));
        dispatch(undoPresentation());
        dispatch(redoPresentation());
    } finally {
        unsubscribe();
    }

    expect(updates).toHaveLength(3);
    const [moved, undone, redone] = updates;
    expect(moved.presentation.presentation?.slides.map((slide) => slide.id)).toEqual([
        'second',
        'presentation-1',
    ]);
    expect(moved.history.past).toEqual([...before.history.past, before.presentation.presentation]);
    expect(undone.presentation.presentation).toBe(before.presentation.presentation);
    expect(undone.history.future).toEqual([moved.presentation.presentation]);
    expect(redone.presentation.presentation).toBe(moved.presentation.presentation);
    expect(redone.history.future).toEqual([]);
});

test('повторное сохранение не создаёт лишний шаг отмены и сохраняет возможность повтора', () => {
    dispatch(updatePresentationName('B'));
    const saved = getState().presentation.presentation!;
    dispatch(pushHistory(saved));
    dispatch(pushHistory(saved));
    expect(getState().history.lastSaved).toBe(saved);
    expect(getState().history.past).toHaveLength(1);
    dispatch(undoPresentation());
    expect(getState().presentation.presentation?.name).toBe('A');
    dispatch(pushHistory(getState().presentation.presentation!));
    dispatch(redoPresentation());
    expect(getState().presentation.presentation).toBe(saved);
});

test('открытие, создание и удаление очищают историю и отметку о сохранённой версии', () => {
    dispatch(addSlide('second'));
    dispatch(pushHistory(getState().presentation.presentation!));
    dispatch(undoPresentation());
    dispatch(setPresentation(createPresentation('Новая', 'next')));
    expect(getState().history).toEqual({ past: [], future: [] });
    dispatch(addSlide('other'));
    dispatch(pushHistory(getState().presentation.presentation!));
    dispatch(clearHistory());
    expect(getState().history).toEqual({ past: [], future: [] });
});
