import { usePresentationLibrary } from '../../hooks/usePresentationLibrary.js';
import type { usePresentations } from '../../hooks/usePresentations.js';
import Button from '../Button/Button.js';
import PresentationItem from '../PresentationItem/PresentationItem.js';
import styles from './PresentationLibrary.module.css';

export default function PresentationLibrary({ files }: { files: ReturnType<typeof usePresentations> }) {
    const { dialog, items, pending, error, open, remove, create } = usePresentationLibrary(files);
    const locked = pending && items.length > 0;

    return (
        <dialog
            ref={dialog}
            className={styles.library}
            aria-labelledby="library-title"
            onCancel={(event) => locked && event.preventDefault()}
            onClose={files.closeLibrary}
        >
            <div className={styles.heading}>
                <h2 id="library-title">Мои презентации</h2>
                <Button
                    className={styles.close}
                    aria-label="Закрыть"
                    onClick={files.closeLibrary}
                    disabled={locked}
                >
                    ×
                </Button>
            </div>
            <Button className={styles.create} onClick={create} disabled={pending}>
                + Новая презентация
            </Button>
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            {!items.length && !error && (
                <p className={styles.message}>
                    {pending ? 'Загрузка…' : 'Здесь появятся презентации, которые вы сохраните на сервере.'}
                </p>
            )}
            <div className={styles.list} aria-busy={pending}>
                {items.map((item) => (
                    <PresentationItem
                        key={item.id}
                        item={item}
                        current={item.id === files.currentId}
                        disabled={pending}
                        onOpen={() => open(item.id)}
                        onDelete={() => remove(item)}
                    />
                ))}
            </div>
        </dialog>
    );
}
