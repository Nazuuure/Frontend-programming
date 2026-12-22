import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import AuthPage from '../AuthPage/AuthPage.js';
import EditorPage from '../EditorPage/EditorPage.js';
import PresentationsPage from '../PresentationsPage/PresentationsPage.js';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute.js';
import Toast from '../Toast/Toast.js';
import ViewPage from '../ViewPage/ViewPage.js';

const router = createBrowserRouter([
    { path: '/login', element: <AuthPage key="login" mode="login" /> },
    { path: '/register', element: <AuthPage key="register" mode="register" /> },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/', element: <PresentationsPage /> },
            { path: '/editor/:id?', element: <EditorPage /> },
            { path: '/view/:id', element: <ViewPage /> },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
]);

export default function App() {
    return (
        <>
            <RouterProvider router={router} />
            <Toast />
        </>
    );
}
