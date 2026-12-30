import { useTextEditing } from '../../hooks/useTextEditing.js';
import React, { memo, useCallback } from 'react';
import type { SlideObject as SlideObjectType } from '../../types.js';
import TextInput from '../TextInput/TextInput.js';
import { useResize } from '../../hooks/useResize.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = {
    object: SlideObjectType;
    scale?: number;
} & (
    | { readOnly: true }
    | {
          readOnly?: false;
          isSelected: boolean;
          onSelect: (objectId: string, shiftKey: boolean) => void;
          onDragStart?: (event: React.MouseEvent) => void;
          onResizeEnd: (id: string, width: number, height: number) => void;
          onTextChange?: (id: string, newContent: string) => void;
      }
);

function SlideObject(props: SlideObjectProps) {
    const { object, scale = 1 } = props;
    const isSelected = !props.readOnly && props.isSelected;
    const onDragStart = props.readOnly ? undefined : props.onDragStart;
    const { size, handleResizePointerDown } = useResize(
        object,
        scale,
        props.readOnly ? undefined : props.onResizeEnd,
    );

    const { isEditing, textValue, setTextValue, handleDoubleClick, handleBlur, handleKeyDown } =
        useTextEditing(object, !!props.readOnly, props.readOnly ? undefined : props.onTextChange);
    const textStyle =
        object.type === 'text'
            ? { fontFamily: object.fontFamily, fontSize: object.fontSize * scale, color: object.fontColor }
            : undefined;
    const objectStyle: React.CSSProperties = {
        position: 'absolute',
        left: `${object.x * scale}px`,
        top: `${object.y * scale}px`,
        width: `${size.width * scale}px`,
        height: `${size.height * scale}px`,
        pointerEvents: props.readOnly ? 'none' : undefined,
        userSelect: isEditing ? 'text' : 'none',
        cursor: isEditing ? 'text' : isSelected ? 'move' : 'pointer',
        outline: isSelected ? '1px solid #111' : 'none',
        boxShadow: isSelected ? '0 0 0 2px white' : undefined,
        zIndex: isSelected ? 10 : 1,
    };

    const handleMouseDown = useCallback(
        (event: React.MouseEvent) => {
            if (isSelected && !isEditing && event.button === 0 && !event.shiftKey) onDragStart?.(event);
        },
        [isSelected, isEditing, onDragStart],
    );

    return (
        <div
            style={objectStyle}
            onMouseDown={handleMouseDown}
            onDoubleClick={handleDoubleClick}
            onClick={
                props.readOnly
                    ? undefined
                    : (event) => {
                          event.stopPropagation();
                          if (!isEditing) props.onSelect(object.id, event.shiftKey);
                      }
            }
        >
            {object.type === 'image' ? (
                <img src={object.imageUrl} alt="" className={styles.image} draggable={false} />
            ) : isEditing ? (
                <TextInput
                    multiline
                    value={textValue}
                    onChange={setTextValue}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className={styles.text}
                    style={textStyle}
                />
            ) : (
                <p className={styles.text} style={textStyle}>
                    {object.content}
                </p>
            )}

            {isSelected && !isEditing && (
                <div
                    className={styles.resizeHandle}
                    onPointerDown={handleResizePointerDown}
                    onClick={(event) => event.stopPropagation()}
                    onDoubleClick={(event) => event.stopPropagation()}
                />
            )}
        </div>
    );
}

export default memo(SlideObject);
