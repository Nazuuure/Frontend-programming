import { useEffect, useRef } from 'react';
import type { TextObject, TextStylesOptions } from '../types.js';
import { dispatch } from '../editor.js';
import { dispatchUpdateTextObjectStyle } from '../functions/dispatchFunctions.js';

const minSize = 8;
const maxSize = 200;

export function useTextStyle(slideId: string, object: TextObject) {
    const { fontSize } = object;
    const sizeInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (sizeInput.current) sizeInput.current.value = String(object.fontSize);
    }, [object.id, object.fontSize]);

    function updateStyle(newStyles: TextStylesOptions) {
        dispatch(dispatchUpdateTextObjectStyle, { slideId, objectId: object.id, newStyles });
    }

    function changeSize(value: number) {
        const next = Math.max(minSize, Math.min(maxSize, Math.round(value)));
        if (next === fontSize) return;
        updateStyle({ fontSize: next });
    }

    function handleSizeChange(event: React.ChangeEvent<HTMLInputElement>) {
        const value = event.target.valueAsNumber;
        if (value >= minSize && value <= maxSize) changeSize(value);
    }

    function handleSizeBlur(event: React.FocusEvent<HTMLInputElement>) {
        const value = event.target.valueAsNumber;
        if (Number.isFinite(value)) changeSize(value);
        event.target.value = String(fontSize);
    }

    return { sizeInput, updateStyle, changeSize, minSize, maxSize, handleSizeChange, handleSizeBlur };
}
