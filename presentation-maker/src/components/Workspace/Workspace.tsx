import { useCallback, useState } from 'react';
import { useSelection } from '../../hooks/useSelection.js';
import { useDrag } from '../../hooks/useDrag.js';
import { useSlideScale } from '../../hooks/useSlideScale.js';
import SlideProperties from '../SlideProperties/SlideProperties.js';
import { getBackgroundStyle } from '../../utils/background.js';
import type { GradientBackground, Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import TextStylePanel from '../TextStylePanel/TextStylePanel.js';
import { dispatch } from '../../editor.js';
import { dispatchResizeObject, dispatchUpdateTextObjectContent } from '../../functions/dispatchFunctions.js';
import styles from './Workspace.module.css';

type WorkspaceProps = {
  slide: Slide;
  tools: HTMLDivElement | null;
};

function Workspace({ slide, tools }: WorkspaceProps) {
  const [preview, setPreview] = useState<GradientBackground | null>(null);
  const { workspace, scale } = useSlideScale();
  const { selectedObjectIds, selectedObject, handleSelect, handleWorkspaceClick } = useSelection(slide);
  const { slideRef, offset, handleDragStart, handleMouseDownCapture, handleClickCapture } =
    useDrag(slide, selectedObjectIds, scale);

  const handleResizeEnd = useCallback((objectId: string, width: number, height: number) => {
    dispatch(dispatchResizeObject, { slideId: slide.id, objectId, newSizes: { width, height } });
  }, [slide.id]);

  const handleTextChange = useCallback((objectId: string, content: string) => {
    dispatch(dispatchUpdateTextObjectContent, { slideId: slide.id, objectId, content });
  }, [slide.id]);

  return (
    <section
      aria-label="Рабочая область"
      ref={workspace}
      className={styles.workspace}
      onClick={handleWorkspaceClick}
      onMouseDownCapture={handleMouseDownCapture}
      onClickCapture={handleClickCapture}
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
        {slide.objects.map(object => {
          const isSelected = selectedObjectIds.includes(object.id);
          const displayedObject = offset && isSelected
            ? { ...object, x: object.x + offset.x, y: object.y + offset.y }
            : object;
          return (
            <SlideObject
              key={object.id}
              object={displayedObject}
              scale={scale}
              isSelected={isSelected}
              onSelect={handleSelect}
              onDragStart={isSelected ? handleDragStart : undefined}
              onResizeEnd={handleResizeEnd}
              onTextChange={handleTextChange}
            />
          );
        })}
      </div>
    </section>
  );
}

export default Workspace;
