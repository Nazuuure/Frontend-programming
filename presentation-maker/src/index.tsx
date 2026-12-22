import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './components/App/App.js';
import { store } from './store/index.js';

createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
        <App />
    </Provider>,
);
