import { expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import App from '../App.js';
import { store } from '../store/index.js';
import { undo, redo } from '../store/slices/historySlice.js';
import { getCanRedo, getCanUndo, getIsPreviewMode } from '../store/slices/selectors.js';
import * as actions from '../store/slices/presentationSlice.js';

function renderApp() {
  return renderToStaticMarkup(<Provider store={store}><App /></Provider>);
}

test('App reads the presentation and preview mode from Redux', () => {
  expect(renderApp()).toContain('Загрузка...');
  store.dispatch(actions.setPresentation({
    id: 'demo', name: 'Demo',
    slides: [{ id: 'a', objects: [] }, { id: 'b', objects: [] }],
  }));
  expect(renderApp()).toContain('Demo');
  store.dispatch(actions.setActiveSlide('b'));
  store.dispatch(actions.updatePresentationName('Edited'));
  expect(renderApp()).toContain('Edited');
  expect(store.getState().presentation.activeSlideId).toBe('b');
  store.dispatch(undo());
  expect(renderApp()).toContain('Demo');
  store.dispatch(redo());
  expect(renderApp()).toContain('Edited');
  store.dispatch(actions.setPreviewMode(true));
  expect(renderApp()).toContain('Слайд 1 из 2');
  store.dispatch(actions.setPreviewMode(false));
  expect(getIsPreviewMode(store.getState())).toBe(false);
  expect(renderApp()).toContain('Edited');
});

test('moving and deleting a group each take one undo step', () => {
  const { dispatch, getState } = store;
  const state = () => getState().presentation;
  const objects = () => state().presentation!.slides[0].objects;
  dispatch(actions.setPresentation({
    id: 'group', name: 'Group', slides: [{ id: 'a', objects: [] }],
  }));
  for (const x of [10, 20, 30]) {
    dispatch(actions.addTextObject({ slideId: 'a', options: { x } }));
  }
  const [first, second, third] = objects();
  dispatch(actions.selectObject(third.id));
  dispatch(actions.selectObject(first.id));
  dispatch(actions.toggleSelectObject(second.id));
  expect(state().selectedObjectIds).toEqual([first.id, second.id]);
  dispatch(actions.moveObjects({
    slideId: 'a', objectIds: state().selectedObjectIds, delta: { x: 5, y: 7 },
  }));
  expect(objects().map(o => [o.x, o.y])).toEqual([[15, 7], [25, 7], [30, 0]]);
  dispatch(actions.removeSelectedObjects());
  expect(objects()).toEqual([third]);
  expect(state().selectedObjectIds).toEqual([]);
  store.dispatch(undo());
  expect(objects().map(o => o.x)).toEqual([15, 25, 30]);
  store.dispatch(undo());
  expect(objects().map(o => o.x)).toEqual([10, 20, 30]);
  dispatch(actions.selectObject(first.id));
  dispatch(actions.setPreviewMode(true));
  dispatch(actions.setPreviewMode(false));
  expect(getCanRedo(getState())).toBe(true);
  store.dispatch(redo());
  expect(objects().map(o => o.x)).toEqual([15, 25, 30]);
  dispatch(actions.updatePresentationName('Changed'));
  expect(getCanRedo(getState())).toBe(false);
});

test('Redux slide actions update the active slide and history buttons', () => {
  const { dispatch, getState } = store;
  const state = () => getState().presentation;
  dispatch(actions.setPresentation({ id: 'p', name: 'Slides', slides: [] }));
  expect(getCanUndo(getState())).toBe(false);
  dispatch(actions.addSlide());
  const id = state().activeSlideId!;
  expect(getCanUndo(getState())).toBe(true);
  dispatch(actions.removeSlides({ slideIds: [id] }));
  expect(state().activeSlideId).toBeNull();
  store.dispatch(undo());
  expect(state().activeSlideId).toBe(id);
  expect(getCanRedo(getState())).toBe(true);
  store.dispatch(redo());
  expect(state().activeSlideId).toBeNull();
  expect(getCanRedo(getState())).toBe(false);
});

test('undo and redo restore slide order and the active slide without recording navigation', () => {
  const { dispatch, getState } = store;
  dispatch(actions.setPresentation({
    id: 'order', name: 'Slides',
    slides: [{ id: 'a', objects: [] }, { id: 'b', objects: [] }],
  }));
  dispatch(actions.setActiveSlide('b'));
  dispatch(actions.moveSlide({ slideId: 'b', newIndex: 0 }));
  const order = () => getState().presentation.presentation!.slides.map(slide => slide.id);
  expect(order()).toEqual(['b', 'a']);
  dispatch(actions.setActiveSlide('a'));
  expect(getState().history.past).toHaveLength(1);
  dispatch(undo());
  expect(order()).toEqual(['a', 'b']);
  expect(getState().presentation.activeSlideId).toBe('b');
  dispatch(redo());
  expect(order()).toEqual(['b', 'a']);
  expect(getState().presentation.activeSlideId).toBe('a');
});
