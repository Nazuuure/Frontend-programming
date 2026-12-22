import { useJsonFile } from '../../hooks/useJsonFile.js';
import type { Presentation } from '../../types.js';
import Button from '../Button/Button.js';
import styles from './JsonFiles.module.css';

type JsonFilesProps = {
    presentation?: Presentation;
    disabled?: boolean;
};

export default function JsonFiles({ presentation, disabled }: JsonFilesProps) {
    const { input, exportFile, importFile } = useJsonFile();

    return (
        <div className={presentation ? styles.tools : undefined}>
            <input ref={input} hidden type="file" accept=".json,application/json" onChange={importFile} />
            <Button className={styles.button} onClick={() => input.current?.click()} disabled={disabled}>
                Загрузить JSON
            </Button>
            {presentation && (
                <Button className={styles.button} onClick={() => exportFile(presentation)}>
                    Скачать JSON
                </Button>
            )}
        </div>
    );
}
