import * as icons from '../../assets/icons/index.js';
import styles from './Toolbar.module.css';

type Props = {
  icon: keyof typeof icons;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  swatch?: string;
};

export default function IconButton({ icon, label, onClick, disabled, swatch, pressed }: Props) {
  return (
    <button type="button" className={styles.button} data-icon={icon}
      aria-pressed={pressed} aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      <span className={styles.icon} aria-hidden="true" style={{ maskImage: `url("${icons[icon]}")` }} />
      {swatch && <span className={styles.swatch} aria-hidden="true" style={{ backgroundColor: swatch }} />}
    </button>
  );
}
