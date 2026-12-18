import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './components/App/App.js';
import { createTestPresentation } from './data.js';
import { loadPresentationFromLocalStorage } from './functions/storage.js';
import { store } from './store/index.js';
import { setPresentation } from './store/slices/presentationSlice.js';

const initialData = loadPresentationFromLocalStorage() ?? createTestPresentation();
store.dispatch(setPresentation(initialData));

const root = createRoot(document.getElementById('root')!);
root.render(
    <Provider store={store}>
        <App />
    </Provider>,
);
