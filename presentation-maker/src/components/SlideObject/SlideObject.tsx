import React, { useRef, useState } from 'react';
import type { SlideObject as SlideObjectType } from '../../types.js';
import TextInput from '../TextInput/TextInput.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = {
  object: SlideObjectType;
  scale?: number;
} & ({ readOnly: true } | {
  readOnly?: false;
  isSelected: boolean;
  onSelect: (objectId: string, shiftKey: boolean) => void;
  onDragStart: (event: React.MouseEvent) => void;
  onResizeEnd: (id: string, width: number, height: number) => void;
  onTextChange?: (id: string, newContent: string) => void; 
});

function SlideObject(props: SlideObjectProps) {
  const { object, scale = 1 } = props;
  const isSelected = !props.readOnly && props.isSelected;
  const objectRef = useRef<HTMLDivElement>(null);
  
  const [isEditing, setIsEditing] = useState(false);

  const isTextObject = object.type === 'text';
  const textContent = isTextObject ? object.content : '';
  
  const [textValue, setTextValue] = useState(textContent);

  const objectStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${object.x * scale}px`,
    top: `${object.y * scale}px`,
    width: `${object.width * scale}px`,
    height: `${object.height * scale}px`,
    pointerEvents: props.readOnly ? 'none' : undefined,
    userSelect: isEditing ? 'text' : 'none',
    cursor: isEditing ? 'text' : isSelected ? 'move' : 'pointer',
    outline: isSelected ? `${2 * scale}px solid #2196f3` : 'none',
    zIndex: isSelected ? 10 : 1,
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (props.readOnly || isEditing || e.button !== 0) return;
    if (isSelected && !e.shiftKey) props.onDragStart(e);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (props.readOnly) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    const initialWidth = object.width;
    const initialHeight = object.height;

    const handleResizeMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = (moveEvent.clientX - startX) / scale;
      const deltaY = (moveEvent.clientY - startY) / scale;

      const newWidth = Math.max(20, initialWidth + deltaX);
      const newHeight = Math.max(20, initialHeight + deltaY);

      if (objectRef.current) {
        objectRef.current.style.width = `${newWidth * scale}px`;
        objectRef.current.style.height = `${newHeight * scale}px`;
      }
    };

    const handleResizeMouseUp = (upEvent: MouseEvent) => {
      document.removeEventListener('mousemove', handleResizeMouseMove);
      document.removeEventListener('mouseup', handleResizeMouseUp);

      const deltaX = (upEvent.clientX - startX) / scale;
      const deltaY = (upEvent.clientY - startY) / scale;
      props.onResizeEnd(object.id, Math.max(20, initialWidth + deltaX), Math.max(20, initialHeight + deltaY));
    };

    document.addEventListener('mousemove', handleResizeMouseMove);
    document.addEventListener('mouseup', handleResizeMouseUp);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!props.readOnly && !e.shiftKey && object.type === 'text') {
      e.stopPropagation();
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
      ref={objectRef}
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
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: `${10 * scale}px`,
            height: `${10 * scale}px`,
            background: '#2196f3',
            cursor: 'nwse-resize',
          }}
          onMouseDown={handleResizeMouseDown}
        />
      )}
    </div>
  );
}

export default SlideObject;
