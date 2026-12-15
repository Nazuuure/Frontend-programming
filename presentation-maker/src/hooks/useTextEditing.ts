import { useState } from 'react';
import type { SlideObject } from '../types.js';

export function useTextEditing(
    object: SlideObject,
    readOnly: boolean,
    onTextChange?: (id: string, content: string) => void,
) {
    const [isEditing, setIsEditing] = useState(false);

    const isTextObject = object.type === 'text';
    const textContent = isTextObject ? object.content : '';

    const [textValue, setTextValue] = useState(textContent);

    const handleDoubleClick = (event: React.MouseEvent) => {
        if (!readOnly && !isEditing && !event.shiftKey && object.type === 'text') {
            event.stopPropagation();
            setTextValue(object.content);
            setIsEditing(true);
        }
    };

    const handleBlur = () => {
        setIsEditing(false);
        if (!readOnly && onTextChange && textValue !== textContent) {
            onTextChange(object.id, textValue);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleBlur();
        }
    };

    return { isEditing, textValue, setTextValue, handleDoubleClick, handleBlur, handleKeyDown };
}
