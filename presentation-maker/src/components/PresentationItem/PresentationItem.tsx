import { useThumbnail } from '../../hooks/useThumbnail.js';
import type { PresentationInfo } from '../../types.js';
import Button from '../Button/Button.js';
import styles from './PresentationItem.module.css';

type PresentationItemProps = {
    item: PresentationInfo;
    current: boolean;
    disabled: boolean;
    onOpen: () => void;
    onDelete: () => void;
};

export default function PresentationItem({
    item,
    current,
    disabled,
    onOpen,
    onDelete,
}: PresentationItemProps) {
    const src = useThumbnail(item.thumbnail ? item.id : null);
    const date = new Date(item.updated_at).toLocaleString('ru-RU', {
        dateStyle: 'short',
        timeStyle: 'short',
    });

    return (
        <div className={styles.row}>
            <Button className={styles.open} onClick={onOpen} disabled={disabled} aria-current={current}>
                {src ? <img className={styles.cover} src={src} alt="" /> : <span className={styles.cover} />}
                <span className={styles.info}>
                    <strong>{item.name}</strong>
                    <span>
                        {current && 'Открыта · '}
                        {date}
                    </span>
                </span>
            </Button>
            <Button
                className={styles.remove}
                onClick={onDelete}
                disabled={disabled}
                aria-label={`Удалить «${item.name}»`}
            >
                Удалить
            </Button>
        </div>
    );
}
