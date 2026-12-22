import { Link } from 'react-router-dom';
import { useThumbnail } from '../../hooks/useThumbnail.js';
import type { PresentationInfo } from '../../types.js';
import Button from '../Button/Button.js';
import styles from './PresentationItem.module.css';

type PresentationItemProps = {
    item: PresentationInfo;
    disabled: boolean;
    onDelete: () => void;
};

export default function PresentationItem({ item, disabled, onDelete }: PresentationItemProps) {
    const src = useThumbnail(item.thumbnail ? item.id : null);
    const date = new Date(item.updated_at).toLocaleString('ru-RU', {
        dateStyle: 'short',
        timeStyle: 'short',
    });

    return (
        <div className={styles.row}>
            <Link className={styles.open} to={`/editor/${item.id}`}>
                {src ? <img className={styles.cover} src={src} alt="" /> : <span className={styles.cover} />}
                <span className={styles.info}>
                    <strong>{item.name}</strong>
                    <span>{date}</span>
                </span>
            </Link>
            <Link className={styles.view} to={`/view/${item.id}`}>
                Просмотр
            </Link>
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
