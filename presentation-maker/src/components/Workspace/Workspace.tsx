import SlideProperties from '../SlideProperties/SlideProperties.js';
import { getBackgroundStyle } from '../../utils/background.js';
// src/components/Workspace/Workspace.tsx
import { useState, useEffect, useRef } from 'react';
import type { GradientBackground, Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import TextStylePanel from '../TextStylePanel/TextStylePanel.js';
import { dispatch } from '../../editor.js';
import { 
  dispatchMoveObject, 
  dispatchResizeObject,
  dispatchRemoveObject
} from '../../functions/dispatchFunctions.js';
import styles from './Workspace.module.css';

type WorkspaceProps = {
  slide: Slide;
  tools: HTMLDivElement | null;
};

function Workspace({ slide, tools }: WorkspaceProps) {
  const [preview, setPreview] = useState<GradientBackground | null>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!workspace.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(1, width / 800, height / 450));
    });
    observer.observe(workspace.current);
    return () => observer.disconnect();
  }, []);

  const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);
  // Отмена вставки и повтор удаления могут убрать выделенный объект.
  const existingIds = selectedObjectIds.filter(id => slide.objects.some(obj => obj.id === id));
  if (existingIds.length !== selectedObjectIds.length) setSelectedObjectIds(existingIds);
  const selectedObject = selectedObjectIds.length === 1
    ? slide.objects?.find(obj => obj.id === selectedObjectIds[0])
    : undefined;

  const handleSelect = (objectId: string, shiftKey: boolean) => {
    if (!shiftKey) {
      setSelectedObjectIds([objectId]);
      return;
    }

    setSelectedObjectIds(ids => ids.includes(objectId)
      ? ids.filter(id => id !== objectId)
      : [...ids, objectId]);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedObjectIds.length === 0) return;

      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        dispatch(presentation => selectedObjectIds.reduce(
          (current, objectId) => dispatchRemoveObject(current, { slideId: slide.id, objectId }),
          presentation
        ));
        setSelectedObjectIds([]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedObjectIds, slide.id]);

  const slideRef = useRef<HTMLDivElement>(null);
  const dragController = useRef<AbortController | null>(null);
  const dragged = useRef(false);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => () => dragController.current?.abort(), []);

  const handleDragStart = (event: React.MouseEvent) => {
    const container = slideRef.current;
    const objects = slide.objects?.filter(obj => selectedObjectIds.includes(obj.id));
    if (!container || !objects?.length || !scale) return;

    const getPoint = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
    };
    const start = getPoint(event.nativeEvent);

    // Ограничиваем смещение всей группы, сохраняя расстояния между объектами.
    const minX = -Math.min(...objects.map(obj => obj.x));
    const minY = -Math.min(...objects.map(obj => obj.y));
    const maxX = 800 - Math.max(...objects.map(obj => obj.x + obj.width));
    const maxY = 450 - Math.max(...objects.map(obj => obj.y + obj.height));
    const getOffset = (e: MouseEvent) => {
      const point = getPoint(e);
      return {
        x: Math.max(minX, Math.min(maxX, point.x - start.x)),
        y: Math.max(minY, Math.min(maxY, point.y - start.y)),
      };
    };

    dragController.current?.abort();
    const controller = new AbortController();
    dragController.current = controller;
    const { signal } = controller;

    document.addEventListener('mousemove', e => {
      if (e.clientX !== event.clientX || e.clientY !== event.clientY) dragged.current = true;
      setOffset(getOffset(e));
    }, { signal });

    const stopDrag = () => {
      controller.abort();
      setOffset(null);
    };
    window.addEventListener('blur', stopDrag, { signal });
    document.addEventListener('mouseup', e => {
      if (e.button !== 0) return;
      stopDrag();
      if (!dragged.current) return;
      const delta = getOffset(e);
      if (!delta.x && !delta.y) return;

      dispatch(presentation => {
        let current = presentation;
        for (const obj of objects) {
          current = dispatchMoveObject(current, {
            slideId: slide.id,
            objectId: obj.id,
            newCoordinates: { x: obj.x + delta.x, y: obj.y + delta.y },
          });
        }
        return current;
      });
    }, { signal });
  };

  const handleResizeEnd = (objectId: string, width: number, height: number) => {
    dispatch(dispatchResizeObject, {
      slideId: slide.id,
      objectId: objectId,
      newSizes: { width, height }
    });
  };

  const handleTextChange = (objectId: string, newContent: string) => {
    dispatch((presentation) => {
      return {
        ...presentation,
        slides: presentation.slides.map(s => {
          if (s.id === slide.id) {
            return {
              ...s,
              objects: s.objects.map(obj => {
                if (obj.id === objectId && obj.type === 'text') {
                  return { ...obj, content: newContent };
                }
                return obj;
              })
            };
          }
          return s;
        })
      };
    });
  };

  const handleWorkspaceClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) setSelectedObjectIds([]);
  };

  return (
    <div
      ref={workspace}
      className={styles.workspace}
      onClick={handleWorkspaceClick}
      onMouseDownCapture={() => { dragged.current = false; }}
      onClickCapture={event => {
        // Клик после mouseup не должен снимать выделение группы.
        if (dragged.current) event.stopPropagation();
      }}
    >
      {selectedObject?.type === 'text' && (
        <TextStylePanel key={selectedObject.id} slideId={slide.id} object={selectedObject} />
      )}
      <div 
        ref={slideRef}
        className={styles.current_slide} 
        style={{ 
          ...getBackgroundStyle(selectedObjectIds.length ? slide.background : preview ?? slide.background),
          position: 'relative', 
          overflow: 'hidden',
          width: 800 * scale,
          height: 450 * scale
        }}
        onClick={handleWorkspaceClick}
      >
        {tools && selectedObjectIds.length === 0 && (
          <SlideProperties tools={tools} slide={slide} onPreview={setPreview} />
        )}
        {slide.objects?.map((object, index) => (
          <SlideObject 
            key={object.id ?? index} 
            object={offset && selectedObjectIds.includes(object.id)
              ? { ...object, x: object.x + offset.x, y: object.y + offset.y }
              : object}
            scale={scale}
            isSelected={selectedObjectIds.includes(object.id)}
            onSelect={handleSelect}
            onDragStart={handleDragStart}
            onResizeEnd={handleResizeEnd}
            onTextChange={handleTextChange}
          />
        ))}
      </div>    
    </div>
  );
}

export default Workspace;
