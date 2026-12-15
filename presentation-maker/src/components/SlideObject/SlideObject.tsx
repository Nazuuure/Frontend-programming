import React, { memo, useCallback, useState } from 'react';
import type { SlideObject as SlideObjectType } from '../../types.js';
import TextInput from '../TextInput/TextInput.js';
import { useResize } from '../../hooks/useResize.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = {
  object: SlideObjectType;
  scale?: number;
} & ({ readOnly: true } | {
  readOnly?: false;
  isSelected: boolean;
  onSelect: (objectId: string, shiftKey: boolean) => void;
  onDragStart?: (event: React.MouseEvent) => void;
  onResizeEnd: (id: string, width: number, height: number) => void;
  onTextChange?: (id: string, newContent: string) => void;
});

function SlideObject(props: SlideObjectProps) {
  const { object, scale = 1 } = props;
  const isSelected = !props.readOnly && props.isSelected;
  const onDragStart = props.readOnly ? undefined : props.onDragStart;
  const { size, handleResizePointerDown } = useResize(object, scale, props.readOnly ? undefined : props.onResizeEnd);

  const [isEditing, setIsEditing] = useState(false);

  const isTextObject = object.type === 'text';
  const textContent = isTextObject ? object.content : '';

  const [textValue, setTextValue] = useState(textContent);

  const objectStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${object.x * scale}px`,
    top: `${object.y * scale}px`,
    width: `${size.width * scale}px`,
    height: `${size.height * scale}px`,
    pointerEvents: props.readOnly ? 'none' : undefined,
    userSelect: isEditing ? 'text' : 'none',
    cursor: isEditing ? 'text' : isSelected ? 'move' : 'pointer',
    outline: isSelected ? `${2 * scale}px solid #2196f3` : 'none',
    zIndex: isSelected ? 10 : 1,
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isSelected && !isEditing && e.button === 0 && !e.shiftKey) onDragStart?.(e);
  }, [isSelected, isEditing, onDragStart]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!props.readOnly && !isEditing && !e.shiftKey && object.type === 'text') {
      e.stopPropagation();
      setTextValue(object.content);
      setIsEditing(true);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (!props.readOnly && props.onTextChange && textValue !== textContent) {
      props.onTextChange(object.id, textValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleBlur();
    }
  };

  return (
    <div
      style={objectStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      onClick={props.readOnly ? undefined : (e) => {
        e.stopPropagation();
        if (!isEditing) props.onSelect(object.id, e.shiftKey);
      }}
    >
      {object.type === 'image' ? (
        <img
          src={object.imageUrl}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          draggable={false}
        />
      ) : (
        isEditing ? (
          <TextInput
            multiline
            value={textValue}
            onChange={setTextValue}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            autoFocus
            style={{
              width: '100%',
              height: '100%',
              fontFamily: object.fontFamily ?? 'Arial',
              fontSize: `${(object.fontSize ?? 16) * scale}px`,
              color: object.fontColor ?? '#000000',
              margin: 0,
              padding: 0,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              resize: 'none',
              whiteSpace: 'pre-wrap',
            }}
          />
        ) : (
          <p
            style={{
              width: '100%',
              height: '100%',
              fontFamily: object.fontFamily ?? 'Arial',
              fontSize: `${(object.fontSize ?? 16) * scale}px`,
              color: object.fontColor ?? '#000000',
              margin: 0,
              overflow: 'hidden',
              whiteSpace: 'pre-wrap',
            }}
          >
            {object.content}
          </p>
        )
      )}

      {isSelected && !isEditing && (
        <div
          className={styles.resizeHandle}
          onPointerDown={handleResizePointerDown}
          onClick={event => event.stopPropagation()}
          onDoubleClick={event => event.stopPropagation()}
        />
      )}
    </div>
  );
}

export default memo(SlideObject);
