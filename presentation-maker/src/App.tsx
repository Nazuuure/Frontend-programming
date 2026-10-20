import type { Presentation, Slide } from './types.js';
import { useState, useEffect } from 'react';
import Toolbar from './components/Toolbar/Toolbar.js';
import SlideList from './components/SlideList/SlideList.js';
import Workspace from './components/Workspace/Workspace.js';
import PreviewOverlay from './components/PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';
import { setPreviewMode, getPreviewMode } from './editor.js';

interface AppProps {
  presentation: Presentation;
}

function App({ presentation }: AppProps) {
  const [selectedSlideId, setSelectedSlideId] = useState<string>(presentation.slides[0]?.id ?? undefined);

  const directionSlide = (direction: 'next' | 'prev') => {
    if (!selectedSlideId || presentation.slides.length <= 1) return;

    const currentIndex = presentation.slides.findIndex(s => s.id === selectedSlideId);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;
    if (direction === 'next' && currentIndex < presentation.slides.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (direction === 'prev' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    }

    if (nextIndex !== currentIndex) {
      setSelectedSlideId(presentation.slides[nextIndex].id);
    }
  };

  useEffect(() => {
    if (getPreviewMode()) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        directionSlide('next');
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        directionSlide('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedSlideId, presentation.slides]);

  if (getPreviewMode()) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => setPreviewMode(false)}
      />
    );
  }
  const selectedSlide = presentation.slides.find((slide) => slide.id === selectedSlideId) ?? presentation.slides[0] ?? null;

  function handleSetSlideId(slideId: string | undefined) {
    if (slideId) {
      setSelectedSlideId(slideId);
    }
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar
        presentation={presentation}
        currentSlideId={selectedSlideId}
        onSelectSlide={handleSetSlideId}
      />
      <div className={styles.mainArea}>
        <SlideList 
          presentation={presentation} 
          selectedSlideId={selectedSlideId ?? undefined}
          onSelectSlide={setSelectedSlideId}
        />
        {selectedSlide ? (<Workspace slide={selectedSlide} />) : (<div>Нет слайдов</div>)}
      </div>
    </div>
  );
}

export default App;
