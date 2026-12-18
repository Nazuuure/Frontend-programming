import { createRoot } from 'react-dom/client';
import App from './components/App/App.js';
import { addEditorChangeHandler, setInitialState, getState } from './editor.js';
import { createTestPresentation } from './data.js';
import { loadPresentationFromLocalStorage } from './functions/storage.js';

const savedPresentation = loadPresentationFromLocalStorage();
const initialData = savedPresentation ?? createTestPresentation();
setInitialState(initialData);

const root = createRoot(document.getElementById('root')!);

function renderApp(): void {
    const currentPresentation = getState();
    if (!currentPresentation) {
        console.error('Презентация не найдена в менеджере состояний');
        return;
    }
    root.render(<App presentation={currentPresentation} />);
}

renderApp();

addEditorChangeHandler(renderApp);
