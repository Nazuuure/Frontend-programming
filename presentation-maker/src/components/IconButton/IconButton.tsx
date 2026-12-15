import * as icons from '../../assets/icons/index.js';
import styles from './IconButton.module.css';

type IconButtonProps = {
    icon: keyof typeof icons;
    label: string;
    onClick: () => void;
    disabled?: boolean;
    pressed?: boolean;
    swatch?: string;
};

export default function IconButton({ icon, label, onClick, disabled, swatch, pressed }: IconButtonProps) {
    return (
        <button
            type="button"
            className={styles.button}
            data-icon={icon}
            aria-pressed={pressed}
            title={label}
            onClick={onClick}
            disabled={disabled}
        >
            <span className={styles.icon} aria-hidden="true" style={{ maskImage: `url("${icons[icon]}")` }} />
            {swatch && (
                <span className={styles.swatch} aria-hidden="true" style={{ backgroundColor: swatch }} />
            )}
        </button>
    );
}
