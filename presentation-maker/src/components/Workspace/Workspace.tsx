// src/components/Workspace/Workspace.tsx
import { useState, useEffect, useRef } from 'react';
import type { Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import { dispatch } from '../../editor.js';
import { 
  dispatchMoveObject, 
  dispatchResizeObject,
  dispatchRemoveObject
} from '../../functions/dispatchFunctions.js';
import styles from './Workspace.module.css';

type WorkspaceProps = {
  slide: Slide;
};

function Workspace({ slide }: WorkspaceProps) {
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

  const background = slide.background;

  const getBackgroundStyle = () => {
    if (background?.type === 'color') return { backgroundColor: background.color };
    if (background?.type === 'gradient') return { backgroundImage: `linear-gradient(${background.angle ?? 0}deg, ${background.colors.join(', ')})` };
    if (background?.type === 'image') return { backgroundImage: `url(${background.url})`, backgroundSize: 'cover' };
    return { backgroundColor: '#ffffff' };
  };

  const handleDragEnd = (objectId: string, x: number, y: number) => {
    dispatch(dispatchMoveObject, {
      slideId: slide.id,
      objectId: objectId,
      newCoordinates: { x, y }
    });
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
    <div ref={workspace} className={styles.workspace} onClick={handleWorkspaceClick}>
      <div 
        className={styles.current_slide} 
        style={{ 
          ...getBackgroundStyle(), 
          position: 'relative', 
          overflow: 'hidden',
          width: 800 * scale,
          height: 450 * scale
        }}
        onClick={handleWorkspaceClick}
      >
        {slide.objects?.map((object, index) => (
          <SlideObject 
            key={object.id ?? index} 
            object={object} 
            scale={scale}
            isSelected={selectedObjectIds.includes(object.id)}
            onSelect={handleSelect}
            onDragEnd={handleDragEnd}
            onResizeEnd={handleResizeEnd}
            onTextChange={handleTextChange}
          />
        ))}
      </div>    
    </div>
  );
}

export default Workspace;
