import type { Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = {
  slide: Slide;
  slideCount: number;
  isSelected: boolean;
  onDelete: () => void;
  onSelect: () => void;
};

function SlidePreview({ slide, slideCount, isSelected, onSelect, onDelete }: SlidePreviewProps) {
  const background = slide.background;

  const getBackgroundStyle = () => {
    if (background?.type === 'color') return { backgroundColor: background.color };
    if (background?.type === 'gradient') return { backgroundImage: `linear-gradient(${background.angle ?? 0}deg, ${background.colors.join(', ')})` };
    if (background?.type === 'image') return { backgroundImage: `url(${background.url})`, backgroundSize: 'cover' };
    return { backgroundColor: '#ffffff' };
  };

  const PREVIEW_SCALE = 0.25;

  return (
    <div className={styles.slideBase}
      onContextMenu={event => {
        event.preventDefault();
        if (window.confirm("Удалить слайд №" + slideCount + "?")) onDelete();
      }}
    >
      <p className={styles.slideCount}>{slideCount}</p>
      <div
        className={`${styles.slide} ${isSelected ? styles.active : ""}`}
        style={{ 
          ...getBackgroundStyle(), 
          position: 'relative', 
          overflow: 'hidden',
          width: 800 * PREVIEW_SCALE,
          height: 450 * PREVIEW_SCALE
        }}
        onClick={onSelect}
      >
        {slide.objects?.map((object, index) => (
          <SlideObject 
            key={object.id ?? index} 
            object={object} 
            scale={PREVIEW_SCALE}
            readOnly
          />
        ))}
      </div>
    </div>
  );
}

export default SlidePreview;