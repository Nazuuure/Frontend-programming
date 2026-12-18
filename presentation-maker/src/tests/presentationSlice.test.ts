import { configureStore } from '@reduxjs/toolkit';
import { expect, test } from 'vitest';
import { createTestPresentation } from '../data.js';
import presentationReducer, {
    addImageObject,
    addSlide,
    addTextObject,
    clearSelection,
    clearSlideBackground,
    duplicateSlide,
    moveObject,
    moveObjects,
    moveSlide,
    removeObject,
    removeObjects,
    removeSlides,
    resizeObject,
    setActiveSlide,
    setCanRedo,
    setCanUndo,
    setPresentation,
    setPreviewMode,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage,
    toggleSelectObject,
    updatePresentationName,
    updateTextObjectContent,
    updateTextObjectStyle,
} from '../store/slices/presentationSlice.js';

test('loading a presentation resets selection, history flags and preview mode', () => {
    const store = configureStore({ reducer: presentationReducer });
    const initial = store.getState();
    store.dispatch(addSlide('unused'));
    expect(store.getState()).toBe(initial);

    const presentation = createTestPresentation();
    const [first, second] = presentation.slides;
    store.dispatch(setPresentation(presentation));
    expect(store.getState().activeSlideId).toBe(first.id);

    const objectId = first.objects[0].id;
    store.dispatch(toggleSelectObject(objectId));
    expect(store.getState().selectedObjectIds).toEqual([objectId]);
    store.dispatch(toggleSelectObject(objectId));
    expect(store.getState().selectedObjectIds).toEqual([]);
    store.dispatch(toggleSelectObject(objectId));
    store.dispatch(clearSelection());
    expect(store.getState().selectedObjectIds).toEqual([]);

    store.dispatch(toggleSelectObject(objectId));
    store.dispatch(setActiveSlide(second.id));
    store.dispatch(toggleSelectObject(objectId));
    expect(store.getState()).toMatchObject({ activeSlideId: second.id, selectedObjectIds: [] });

    const secondObjectId = second.objects[0].id;
    store.dispatch(toggleSelectObject(secondObjectId));
    store.dispatch(setCanUndo(true));
    store.dispatch(setCanRedo(true));
    store.dispatch(setPreviewMode(true));
    expect(store.getState()).toMatchObject({
        selectedObjectIds: [secondObjectId],
        canUndo: true,
        canRedo: true,
        isPreviewMode: true,
    });

    const empty = { ...presentation, slides: [] };
    store.dispatch(setPresentation(empty));
    expect(store.getState()).toEqual({ ...initial, presentation: empty });
});

test('editing slides keeps the active slide valid after single and group deletion', () => {
    const store = configureStore({ reducer: presentationReducer });
    const presentation = createTestPresentation();
    const [first, second, third] = presentation.slides;
    store.dispatch(setPresentation(presentation));

    store.dispatch(updatePresentationName('Updated'));
    store.dispatch(duplicateSlide({ slideId: second.id, newId: 'copy' }));
    store.dispatch(moveSlide({ slideId: 'copy', newIndex: 0 }));
    expect(store.getState().presentation?.name).toBe('Updated');
    expect(store.getState().presentation?.slides).toEqual([{ ...second, id: 'copy' }, first, second, third]);

    store.dispatch(addSlide('new'));
    expect(store.getState().activeSlideId).toBe('new');
    const withNewSlide = store.getState();
    store.dispatch(addSlide('new'));
    store.dispatch(duplicateSlide({ slideId: second.id, newId: 'copy' }));
    expect(store.getState()).toBe(withNewSlide);

    store.dispatch(setActiveSlide(first.id));
    store.dispatch(toggleSelectObject(first.objects[0].id));
    store.dispatch(removeSlides({ slideIds: [first.id, second.id] }));
    expect(store.getState()).toMatchObject({ activeSlideId: third.id, selectedObjectIds: [] });

    store.dispatch(removeSlides({ slideIds: [third.id, 'new'] }));
    expect(store.getState().activeSlideId).toBe('copy');
    store.dispatch(removeSlides({ slideIds: ['copy'] }));
    expect(store.getState().activeSlideId).toBeNull();
    expect(store.getState().presentation?.slides).toEqual([]);
    expect(presentation.slides).toEqual([first, second, third]);
});

test('object actions preserve the previous model and remove only deleted IDs from selection', () => {
    const store = configureStore({ reducer: presentationReducer });
    const presentation = createTestPresentation();
    store.dispatch(setPresentation(presentation));
    const [first, second] = presentation.slides;
    const slideId = first.id;

    store.dispatch(addTextObject({ slideId, objectId: 'text', options: { content: 'Initial' } }));
    store.dispatch(addImageObject({ slideId, objectId: 'image', imageUrl: 'image.png' }));
    const before = store.getState().presentation?.slides[0];
    store.dispatch(updateTextObjectContent({ slideId, objectId: 'text', content: 'Updated' }));
    store.dispatch(updateTextObjectStyle({ slideId, objectId: 'text', newStyles: { fontSize: 24 } }));
    store.dispatch(resizeObject({ slideId, objectId: 'image', newSizes: { width: 120, height: 80 } }));
    store.dispatch(moveObject({ slideId, objectId: 'image', newCoordinates: { x: 10, y: 20 } }));
    store.dispatch(moveObjects({ slideId, objectIds: ['text', 'image'], delta: { x: 5, y: 10 } }));

    const after = store.getState().presentation;
    expect(after?.slides[0].objects.slice(-2)).toMatchObject([
        { id: 'text', content: 'Updated', fontSize: 24, x: 5, y: 10 },
        { id: 'image', imageUrl: 'image.png', width: 120, height: 80, x: 15, y: 30 },
    ]);
    expect(after?.slides[1]).toBe(second);
    expect(before?.objects.slice(-2)).toMatchObject([
        { id: 'text', content: 'Initial', x: 0, y: 0 },
        { id: 'image', width: 10, height: 10, x: 0, y: 0 },
    ]);

    store.dispatch(toggleSelectObject('text'));
    store.dispatch(toggleSelectObject('image'));
    store.dispatch(removeObject({ slideId, objectId: 'text' }));
    expect(store.getState().selectedObjectIds).toEqual(['image']);
    store.dispatch(removeObjects({ slideId, objectIds: ['image'] }));
    expect(store.getState().selectedObjectIds).toEqual([]);
    expect(store.getState().presentation?.slides[0].objects).toEqual(first.objects);
});

test('background actions update the target slide and ignore a missing slide', () => {
    const store = configureStore({ reducer: presentationReducer });
    const presentation = createTestPresentation();
    const [first, second] = presentation.slides;
    const slideId = second.id;
    store.dispatch(setPresentation(presentation));
    const original = store.getState();
    store.dispatch(clearSlideBackground({ slideId: 'missing' }));
    expect(store.getState()).toBe(original);

    store.dispatch(setSlideBackgroundColor({ slideId, color: '#123456' }));
    expect(store.getState().presentation?.slides[1].background).toEqual({ type: 'color', color: '#123456' });
    store.dispatch(setSlideBackgroundImage({ slideId, imageUrl: 'background.png' }));
    expect(store.getState().presentation?.slides[1].background).toEqual({
        type: 'image',
        url: 'background.png',
    });
    const colors = ['#000000', '#ffffff'];
    store.dispatch(setSlideBackgroundGradient({ slideId, colors, angle: 90 }));
    expect(store.getState().presentation?.slides[1].background).toEqual({
        type: 'gradient',
        colors,
        angle: 90,
    });
    store.dispatch(clearSlideBackground({ slideId }));
    expect(store.getState().presentation?.slides[1].background).toBeUndefined();
    expect(store.getState().presentation?.slides[0]).toBe(first);
});
