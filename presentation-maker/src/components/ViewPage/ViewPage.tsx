import { Link, useNavigate } from 'react-router-dom';
import { useView } from '../../hooks/useView.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import Loading from '../Loading/Loading.js';
import styles from './ViewPage.module.css';

export default function ViewPage() {
    const navigate = useNavigate();
    const { presentation, error } = useView();

    if (error)
        return (
            <div className={styles.status} role="alert">
                {error} <Link to="/">Мои презентации</Link>
            </div>
        );
    if (!presentation) return <Loading />;
    return <PreviewOverlay presentation={presentation} onClose={() => navigate('/')} />;
}
