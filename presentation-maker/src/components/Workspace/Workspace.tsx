// src/components/Workspace/Workspace.tsx
import { useState, useEffect } from 'react';
import type { Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.tsx';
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
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedObjectId(null);
  }, [slide.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedObjectId) return;

      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        dispatch(dispatchRemoveObject, {
          slideId: slide.id,
          objectId: selectedObjectId,
        });
        setSelectedObjectId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedObjectId, slide.id]);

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

  const handleWorkspaceClick = () => {
    setSelectedObjectId(null);
  };

  return (
    <div className={styles.workspace} onClick={handleWorkspaceClick}>
      <div 
        className={styles.current_slide} 
        style={{ 
          ...getBackgroundStyle(), 
          position: 'relative', 
          overflow: 'hidden',
          width: '800px',
          height: '450px' 
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleWorkspaceClick();
          }
        }}
      >
        {slide.objects?.map((object, index) => (
          <SlideObject 
            key={object.id ?? index} 
            object={object} 
            scale={1}
            isSelected={object.id === selectedObjectId}
            onSelect={() => setSelectedObjectId(object.id)}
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
