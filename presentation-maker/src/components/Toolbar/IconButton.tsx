import styles from './Toolbar.module.css';

const paths = {
  play: 'M6 4 Q6 2 8 3 L21 11 Q22 12 21 13 L8 21 Q6 22 6 20 Z',
  save: 'M5 3H16L21 8V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3Z M7 3V9H16V3 M7 21V14H17V21',
  rename: 'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21Z M14 6L18 10 M13 21H21',
  add: 'M19 11V6Q19 4 17 4H4Q2 4 2 6V16Q2 18 4 18H11 M18 14V22M14 18H22',
  remove: 'M3 6H21 M9 6V3H15V6 M6 6L7 21H17L18 6 M10 10V17 M14 10V17',
  text: 'M4 8V4H20V8 M12 4V20 M8 20H16',
  image: 'M14 3H5Q3 3 3 5V19Q3 21 5 21H19Q21 21 21 19V11 M3 18L9 12L14 17L17 14L21 18 M19 2V8M16 5H22 M10 8a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0',
  color: 'M4 2L15 13 M10 5L2 13L10 21L19 12Z M3 13H18',
  background: 'M2 5H22V19H2Z M6 19L13 10L20 19 M9 10a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0',
  check: 'M4 12L10 18L20 6',
  cancel: 'M6 6L18 18 M18 6L6 18',
};

type Props = {
  icon: keyof typeof paths;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  swatch?: string;
};

export default function IconButton({ icon, label, onClick, disabled, swatch }: Props) {
  return (
    <button type="button" className={styles.button} data-icon={icon}
      aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={paths[icon]} />
        {swatch && <circle cx="19" cy="19" r="4" fill={swatch} strokeWidth="1" />}
      </svg>
    </button>
  );
}
