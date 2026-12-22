import { useToast } from '../../hooks/useToast.js';
import Button from '../Button/Button.js';
import styles from './Toast.module.css';

export default function Toast() {
    const { toast, dismiss } = useToast();
    if (!toast) return null;

    return (
        <div className={styles.toast} role={toast.type === 'error' ? 'alert' : 'status'}>
            <span>{toast.message}</span>
            <Button className={styles.close} onClick={dismiss} aria-label="Закрыть уведомление">
                ×
            </Button>
        </div>
    );
}
