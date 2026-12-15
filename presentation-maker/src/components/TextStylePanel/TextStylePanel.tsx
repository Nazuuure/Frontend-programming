import { useEffect, useRef, useState } from 'react';
import type { TextObject, TextStylesOptions } from '../../types.js';
import { dispatch } from '../../editor.js';
import { dispatchUpdateTextObjectStyle } from '../../functions/dispatchFunctions.js';
import styles from './TextStylePanel.module.css';

const fonts = ['Arial', 'Calibri', 'Georgia', 'Times New Roman', 'Verdana', 'Courier New', 'Segoe UI'];
const minSize = 8;
const maxSize = 200;

type TextStylePanelProps = {
  slideId: string;
  object: TextObject;
};

function TextStylePanel({ slideId, object }: TextStylePanelProps) {
  const [values, setValues] = useState({
    fontFamily: object.fontFamily,
    fontColor: object.fontColor,
    fontSize: object.fontSize,
  });
  const { fontFamily, fontColor, fontSize } = values;
  const sizeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sizeInput.current) sizeInput.current.value = String(object.fontSize);
  }, [object.id, object.fontSize]);

  function updateStyle(newStyles: TextStylesOptions) {
    setValues(current => ({ ...current, ...newStyles }));
    dispatch(dispatchUpdateTextObjectStyle, { slideId, objectId: object.id, newStyles });
  }

  function changeSize(value: number) {
    const next = Math.max(minSize, Math.min(maxSize, Math.round(value)));
    if (next === fontSize) return;
    updateStyle({ fontSize: next });
  }

  return (
    <div className={styles.panel} role="group" aria-label="Свойства текста"
      onKeyDown={event => event.stopPropagation()}>
      <select aria-label="Шрифт" value={fontFamily}
        onChange={event => updateStyle({ fontFamily: event.target.value })}>
        {!fonts.includes(fontFamily) && <option>{fontFamily}</option>}
        {fonts.map(font => <option key={font} style={{ fontFamily: font }}>{font}</option>)}
      </select>
      <div className={styles.size}>
        <button type="button" aria-label="Уменьшить шрифт" disabled={fontSize <= minSize}
          onClick={() => changeSize(fontSize - 1)}>−</button>
        <input ref={sizeInput} type="number" aria-label="Размер шрифта"
          min={minSize} max={maxSize} defaultValue={fontSize}
          onChange={event => {
            const value = event.target.valueAsNumber;
            if (value >= minSize && value <= maxSize) changeSize(value);
          }}
          onBlur={event => {
            const value = event.target.valueAsNumber;
            if (Number.isFinite(value)) changeSize(value);
            event.target.value = String(fontSize);
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
        />
        <button type="button" aria-label="Увеличить шрифт" disabled={fontSize >= maxSize}
          onClick={() => changeSize(fontSize + 1)}>+</button>
      </div>
      <input type="color" aria-label="Цвет текста" title="Цвет текста" value={fontColor}
        onChange={event => updateStyle({ fontColor: event.target.value })} />
    </div>
  );
}

export default TextStylePanel;
