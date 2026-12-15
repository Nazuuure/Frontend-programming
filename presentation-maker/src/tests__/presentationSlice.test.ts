import { describe, expect, test } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import reducer, * as actions from '../store/slices/presentationSlice.js';

function setup() {
  const store = configureStore({ reducer });
  store.dispatch(actions.setPresentation({
    id: 'p', name: 'Demo',
    slides: [{ id: 'a', objects: [] }, { id: 'b', objects: [] }],
  }));
  return store;
}

describe('presentationSlice', () => {
  test('ignores edits before loading and resets UI on load', () => {
    const store = configureStore({ reducer });
    store.dispatch(actions.addSlide());
    expect(store.getState().presentation).toBeNull();
    store.dispatch(actions.setCanUndo(true));
    store.dispatch(actions.setCanRedo(true));
    store.dispatch(actions.setPreviewMode(true));
    expect(store.getState()).toMatchObject({ canUndo: true, canRedo: true, isPreviewMode: true });
    store.dispatch(actions.setPresentation({ id: 'empty', name: '', slides: [] }));
    expect(store.getState()).toMatchObject({
      activeSlideId: null, selectedObjectIds: [], canUndo: false, canRedo: false, isPreviewMode: false,
    });
  });

  test('renames, adds, moves and deletes slides, preferring the next slide', () => {
    const { dispatch, getState } = setup();
    expect(getState().activeSlideId).toBe('a');
    dispatch(actions.updatePresentationName('New'));
    expect(getState().presentation?.name).toBe('New');
    const before = getState();
    const add = actions.addSlide();
    dispatch(add);
    expect(getState()).toEqual(reducer(before, add));
    expect(before.presentation?.slides).toHaveLength(2);
    const slideId = getState().activeSlideId!;
    dispatch(actions.moveSlide({ slideId, newIndex: 1 }));
    expect(getState().presentation?.slides.map(s => s.id)).toEqual(['a', slideId, 'b']);
    dispatch(actions.removeSlides({ slideIds: [slideId] }));
    expect(getState().activeSlideId).toBe('b');
    dispatch(actions.removeSlides({ slideIds: ['b'] }));
    expect(getState().activeSlideId).toBe('a');
    dispatch(actions.removeSlides({ slideIds: ['a'] }));
    expect(getState().activeSlideId).toBeNull();
  });

  test('keeps selection local to the active slide and edits a copy independently', () => {
    const { dispatch, getState } = setup();
    const before = getState();
    const add = actions.addTextObject({ slideId: 'a', options: { content: 'Original' } });
    dispatch(add);
    expect(getState()).toEqual(reducer(before, add));
    const objectId = add.payload.object.id;
    dispatch(actions.toggleSelectObject(objectId));
    expect(getState().selectedObjectIds).toEqual([objectId]);
    dispatch(actions.toggleSelectObject(objectId));
    expect(getState().selectedObjectIds).toEqual([]);
    dispatch(actions.toggleSelectObject(objectId));
    dispatch(actions.duplicateSlide({ slideId: 'a' }));
    expect(getState().selectedObjectIds).toEqual([]);
    const target = { slideId: getState().activeSlideId!, objectId };
    dispatch(actions.updateTextObjectContent({ ...target, content: 'Copy' }));
    dispatch(actions.updateTextObjectStyle({ ...target, newStyles: { fontSize: 32 } }));
    const list = getState().presentation!.slides;
    expect(list[0].objects[0]).toMatchObject({ content: 'Original', fontSize: 18 });
    expect(list[1].objects[0]).toMatchObject({ content: 'Copy', fontSize: 32 });
    dispatch(actions.toggleSelectObject(objectId));
    dispatch(actions.setActiveSlide('b'));
    expect(getState().selectedObjectIds).toEqual([]);
    dispatch(actions.toggleSelectObject(objectId));
    expect(getState().selectedObjectIds).toEqual([]);
  });

  test('moves, resizes and removes a selected image', () => {
    const { dispatch, getState } = setup();
    const add = actions.addImageObject({ slideId: 'a', imageUrl: 'photo.png' });
    dispatch(add);
    const target = { slideId: 'a', objectId: add.payload.object.id };
    dispatch(actions.moveObject({ ...target, newCoordinates: { x: 8 } }));
    dispatch(actions.resizeObject({ ...target, newSizes: { width: 90 } }));
    expect(getState().presentation?.slides[0].objects[0]).toMatchObject({
      type: 'image', imageUrl: 'photo.png', x: 8, width: 90,
    });
    dispatch(actions.toggleSelectObject(target.objectId));
    dispatch(actions.clearSelection());
    expect(getState().selectedObjectIds).toEqual([]);
    dispatch(actions.toggleSelectObject(target.objectId));
    dispatch(actions.removeObject(target));
    expect(getState().selectedObjectIds).toEqual([]);
    expect(getState().presentation?.slides[0].objects).toEqual([]);
  });

  test('changes and clears the background of the specified slide', () => {
    const { dispatch, getState } = setup();
    const background = () => getState().presentation?.slides[1].background;
    dispatch(actions.setSlideBackgroundColor({ slideId: 'b', color: '#fff' }));
    expect(background()).toEqual({ type: 'color', color: '#fff' });
    dispatch(actions.setSlideBackgroundImage({ slideId: 'b', imageUrl: 'bg.png' }));
    expect(background()).toEqual({ type: 'image', url: 'bg.png' });
    const gradient = { colors: ['#fff', '#000'], angle: 45 };
    dispatch(actions.setSlideBackgroundGradient({ slideId: 'b', ...gradient }));
    expect(background()).toEqual({ type: 'gradient', ...gradient });
    dispatch(actions.clearSlideBackground({ slideId: 'b' }));
    expect(background()).toBeUndefined();
  });
});
