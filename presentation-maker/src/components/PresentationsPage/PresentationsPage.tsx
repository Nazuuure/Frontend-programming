import { Link, useOutletContext } from 'react-router-dom';
import { usePresentationLibrary } from '../../hooks/usePresentationLibrary.js';
import { logout, type User } from '../../services/auth.js';
import JsonFiles from '../JsonFiles/JsonFiles.js';
import Button from '../Button/Button.js';
import PresentationItem from '../PresentationItem/PresentationItem.js';
import Loading from '../Loading/Loading.js';
import styles from './PresentationsPage.module.css';

export default function PresentationsPage() {
    const user = useOutletContext<User>();
    const { items, pending, error, remove, local } = usePresentationLibrary(user.id);

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.brand}>
                    <img src="/favicon.svg" width="36" height="36" alt="" />
                    Presentation Maker
                </div>
                <span className={styles.email}>{user.email}</span>
                <Button className={styles.logout} onClick={logout}>
                    Выйти
                </Button>
            </header>
            <main className={styles.content}>
                <div className={styles.heading}>
                    <h1>Мои презентации</h1>
                    <JsonFiles />
                    <Link className={styles.create} to="/editor">
                        + Новая презентация
                    </Link>
                </div>
                {local && (
                    <Link className={styles.local} to="/editor?local">
                        Открыть локальную копию «{local.name}»
                    </Link>
                )}
                {error && (
                    <p role="alert" className={styles.error}>
                        {error}
                    </p>
                )}
                {pending && <Loading />}
                {!pending && !items.length && !error && (
                    <div className={styles.empty}>
                        <img src="/favicon.svg" width="64" height="64" alt="" />
                        <h2>Пока нет презентаций</h2>
                        <p>Создайте первую презентацию, чтобы начать работу со слайдами.</p>
                    </div>
                )}
                <div className={styles.list}>
                    {items.map((item) => (
                        <PresentationItem
                            key={item.id + item.updated_at}
                            item={item}
                            disabled={pending}
                            onDelete={() => remove(item)}
                        />
                    ))}
                </div>
            </main>
        </div>
    );
}
