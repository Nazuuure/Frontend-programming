import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../../hooks/useSession.js';
import Button from '../Button/Button.js';
import Loading from '../Loading/Loading.js';
import styles from './ProtectedRoute.module.css';

export default function ProtectedRoute() {
    const { token, user, error, logout } = useSession();
    const location = useLocation();
    if (!token) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    if (error) {
        return (
            <div className={styles.status}>
                <p role="alert">Не удалось проверить сессию. Проверьте подключение к серверу.</p>
                <Button onClick={() => window.location.reload()}>Повторить</Button>
                <Button onClick={logout}>Выйти</Button>
            </div>
        );
    }

    if (!user) return <Loading />;
    return <Outlet context={user} />;
}
