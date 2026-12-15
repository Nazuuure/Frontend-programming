import React, { useEffect, useRef, useState } from 'react';
import type { SlideObject as SlideObjectType } from '../../types.js';
import TextInput from '../TextInput/TextInput.js';
import styles from './SlideObject.module.css';

const MIN_SIZE = 30;

type Size = { width: number; height: number };
type ResizeData = Size & {
  startX: number;
  startY: number;
  controller: AbortController;
};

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
  const resizeRef = useRef<ResizeData | null>(null);
  const [previewSize, setPreviewSize] = useState<Size | null>(null);
  const size = previewSize ?? object;

  useEffect(() => () => resizeRef.current?.controller.abort(), []);
  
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

  const handleMouseDown = (e: React.MouseEvent) => {
    if (props.readOnly || isEditing || e.button !== 0) return;
    if (isSelected && !e.shiftKey) props.onDragStart(e);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (props.readOnly || e.button !== 0 || !scale) return;
    e.preventDefault();

    const controller = new AbortController();
    const { signal } = controller;
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      width: object.width,
      height: object.height,
      controller,
    };

    const getSize = (event: MouseEvent) => {
      const start = resizeRef.current;
      if (!start) return null;
      const width = start.width + (event.clientX - start.startX) / scale;
      const height = start.height + (event.clientY - start.startY) / scale;

      // Маркер должен оставаться доступным внутри слайда.
      return {
        width: Math.max(MIN_SIZE, Math.min(width, 800 - object.x)),
        height: Math.max(MIN_SIZE, Math.min(height, 450 - object.y)),
      };
    };

    const stopResize = () => {
      controller.abort();
      resizeRef.current = null;
      setPreviewSize(null);
    };

    document.addEventListener('mousemove', event => {
      setPreviewSize(getSize(event));
    }, { signal });

    document.addEventListener('mouseup', event => {
      if (event.button !== 0) return;
      const result = getSize(event);
      stopResize();
      if (result && (result.width !== object.width || result.height !== object.height)) {
        props.onResizeEnd(object.id, result.width, result.height);
      }
    }, { signal });

    window.addEventListener('blur', stopResize, { signal });
  };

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
          onMouseDown={handleResizeMouseDown}
          onClick={event => event.stopPropagation()}
          onDoubleClick={event => event.stopPropagation()}
        />
      )}
    </div>
  );
}

export default SlideObject;
