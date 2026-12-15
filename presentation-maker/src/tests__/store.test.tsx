import { expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import App from '../App.js';
import { store } from '../store/index.js';
import { setActiveSlide, setPresentation, setPreviewMode } from '../store/slices/presentationSlice.js';
import * as editor from '../editor.js';
import { updatePresentationName } from '../functions/presentation.js';

function renderApp() {
  return renderToStaticMarkup(<Provider store={store}><App /></Provider>);
}

test('App reads the presentation and preview mode from the same store as editor', () => {
  expect(renderApp()).toContain('Загрузка...');
  store.dispatch(setPresentation({
    id: 'demo', name: 'Demo',
    slides: [{ id: 'a', objects: [] }, { id: 'b', objects: [] }],
  }));
  expect(renderApp()).toContain('Demo');
  store.dispatch(setActiveSlide('b'));
  editor.dispatch(updatePresentationName, 'Edited');
  expect(renderApp()).toContain('Edited');
  expect(store.getState().presentation.activeSlideId).toBe('b');
  editor.undo();
  expect(renderApp()).toContain('Demo');
  editor.redo();
  expect(renderApp()).toContain('Edited');
  editor.setPreviewMode(true);
  expect(renderApp()).toContain('Слайд 1 из 2');
  store.dispatch(setPreviewMode(false));
  expect(editor.getPreviewMode()).toBe(false);
  expect(renderApp()).toContain('Edited');
});
