import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './components/App/App.js';
import AuthPage from './components/AuthPage/AuthPage.js';
import { getToken } from './services/auth.js';
import { store } from './store/index.js';

const root = createRoot(document.getElementById('root')!);
const path = window.location.pathname;
const token = getToken();

if (token && path === '/editor') {
    root.render(
        <Provider store={store}>
            <App token={token} />
        </Provider>,
    );
} else if (!token && (path === '/login' || path === '/register')) {
    root.render(<AuthPage mode={path === '/login' ? 'login' : 'register'} />);
} else {
    window.location.replace(token ? '/editor' : '/login');
}
