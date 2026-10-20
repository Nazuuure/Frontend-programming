// src/components/Button/Button.tsx
import styles from './Button.module.css';

type ButtonProps = {
  onClick?: () => void;
  children?: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

function Button({ onClick, children, disabled, className }: ButtonProps) {
  return (
    <button 
      type="button" 
      onClick={onClick} 
      disabled={disabled}
      className={`${styles.button} ${className || ''}`}
    >
      {children}
    </button>
  );
}

export default Button;
