// src/components/PreviewOverlay/PreviewOverlay.tsx
import type { Presentation } from '../../types.js';
import Button from '../Button/Button.tsx';
import SlideObject from '../SlideObject/SlideObject.tsx';
import { useState, useEffect } from 'react';
import styles from './PreviewOverlay.module.css';

type PreviewOverlayProps = {
  presentation: Presentation;
  onClose: () => void;
};

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [scale, setScale] = useState(1);

  const currentSlide = presentation.slides[slideIndex];

  useEffect(() => {
    const calculateScale = () => {
      const baseWidth = 800;
      const baseHeight = 450;
      
      const scaleX = (window.innerWidth * 0.9) / baseWidth;
      const scaleY = (window.innerHeight * 0.85) / baseHeight;
      
      setScale(Math.min(scaleX, scaleY));
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        onNext();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slideIndex, presentation.slides.length]);

  const onNext = () => {
    if (slideIndex < presentation.slides.length - 1) {
      setSlideIndex(slideIndex + 1);
    }
  };

  const onPrev = () => {
    if (slideIndex > 0) {
      setSlideIndex(slideIndex - 1);
    }
  };

  const getBackgroundStyle = () => {
    if (!currentSlide) return { backgroundColor: '#ffffff' };
    const background = currentSlide.background;

    if (background?.type === 'color') return { backgroundColor: background.color };
    if (background?.type === 'gradient') return { backgroundImage: `linear-gradient(${background.angle ?? 0}deg, ${background.colors.join(', ')})` };
    if (background?.type === 'image') return { backgroundImage: `url(${background.url})`, backgroundSize: 'cover' };
    return { backgroundColor: '#ffffff' };
  };

  if (!currentSlide) {
    return (
      <div className={styles.overlay}>
        <div className={styles.noSlides}>Нет слайдов для показа</div>
        <Button onClick={onClose}>CLOSE</Button>
      </div>
    );
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.topBar}>
        <div className={styles.counter}>
          Слайд <strong>{slideIndex + 1}</strong> из {presentation.slides.length}
        </div>
        <div className={styles.controls}>
          <Button onClick={onPrev} disabled={slideIndex === 0}>{'<'}</Button>
          <Button onClick={onClose}>CLOSE (ESC)</Button>
          <Button onClick={onNext} disabled={slideIndex === presentation.slides.length - 1}>{'>'}</Button>
        </div>
      </div>

      <div className={styles.slideContainer}>
        <div
          className={styles.fullscreenSlide}
          style={{
            ...getBackgroundStyle(),
            position: 'relative',
            overflow: 'hidden',
            width: `${800 * scale}px`,
            height: `${450 * scale}px`,
          }}
        >
          {currentSlide.objects?.map((object, index) => (
            <SlideObject
              key={object.id ?? index}
              object={object}
              scale={scale}
              isSelected={false}
              onSelect={() => {}}
              onDragEnd={() => {}}
              onResizeEnd={() => {}}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default PreviewOverlay;
