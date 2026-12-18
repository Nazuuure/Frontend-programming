import ColorInput from '../ColorInput/ColorInput.js';
import type { TextObject } from '../../types.js';
import { useTextStyle } from '../../hooks/useTextStyle.js';
import Button from '../Button/Button.js';
import styles from './TextStylePanel.module.css';

const fonts = ['Arial', 'Calibri', 'Georgia', 'Times New Roman', 'Verdana', 'Courier New', 'Segoe UI'];
type TextStylePanelProps = {
    slideId: string;
    object: TextObject;
};

function TextStylePanel({ slideId, object }: TextStylePanelProps) {
    const { fontFamily, fontColor, fontSize } = object;
    const { sizeInput, updateStyle, changeSize, minSize, maxSize, handleSizeChange, handleSizeBlur } =
        useTextStyle(slideId, object);

    return (
        <div className={styles.panel} role="group" onKeyDown={(event) => event.stopPropagation()}>
            <select
                title="Шрифт"
                value={fontFamily}
                onChange={(event) => updateStyle({ fontFamily: event.target.value })}
            >
                {!fonts.includes(fontFamily) && <option>{fontFamily}</option>}
                {fonts.map((font) => (
                    <option key={font} style={{ fontFamily: font }}>
                        {font}
                    </option>
                ))}
            </select>
            <div className={styles.size}>
                <Button
                    className={styles.sizeButton}
                    title="Уменьшить шрифт"
                    disabled={fontSize <= minSize}
                    onClick={() => changeSize(fontSize - 1)}
                >
                    −
                </Button>
                <input
                    ref={sizeInput}
                    type="number"
                    title="Размер шрифта"
                    min={minSize}
                    max={maxSize}
                    defaultValue={fontSize}
                    onChange={handleSizeChange}
                    onBlur={handleSizeBlur}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') event.currentTarget.blur();
                    }}
                />
                <Button
                    className={styles.sizeButton}
                    title="Увеличить шрифт"
                    disabled={fontSize >= maxSize}
                    onClick={() => changeSize(fontSize + 1)}
                >
                    +
                </Button>
            </div>
            <ColorInput
                title="Цвет текста"
                value={fontColor}
                onCommit={(fontColor) => updateStyle({ fontColor })}
            />
        </div>
    );
}

export default TextStylePanel;
