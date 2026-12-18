import type { RefObject } from 'react';
import { useColorInput } from '../../hooks/useColorInput.js';
import styles from './ColorInput.module.css';

type ColorInputProps = {
    title: string;
    value: string;
    onCommit: (color: string) => void;
    hidden?: boolean;
    ref?: RefObject<HTMLInputElement | null>;
};

function ColorInput({ title, value, onCommit, hidden, ref }: ColorInputProps) {
    const inputRef = useColorInput(value, onCommit, ref);

    return <input className={styles.input} ref={inputRef} type="color" title={title} hidden={hidden} />;
}

export default ColorInput;
