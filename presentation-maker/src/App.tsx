import type { Presentation } from './types.js';
import { useCallback, useState, useEffect } from 'react';
import Toolbar from './components/Toolbar/Toolbar.js';
import SlideList from './components/SlideList/SlideList.js';
import Workspace from './components/Workspace/Workspace.js';
import PreviewOverlay from './components/PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';
import { dispatch, setPreviewMode, getPreviewMode } from './editor.js';
import { removeSlides } from './functions/slide.js';
import { useHistoryUI } from './hooks/useHistoryUI.js';

interface AppProps {
  presentation: Presentation;
}

function App({ presentation }: AppProps) {
  const [activeId, setSelectedSlideId] = useState<string | undefined>(presentation.slides[0]?.id);
  const selectedSlide = presentation.slides.find(slide => slide.id === activeId) ?? presentation.slides[0];
  const selectedSlideId = selectedSlide?.id;
  const history = useHistoryUI(setSelectedSlideId);

  const [tools, setTools] = useState<HTMLDivElement | null>(null);
  const previewMode = getPreviewMode();
  useEffect(() => {
    if (previewMode) return;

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
  }, [selectedSlideId, presentation.slides, previewMode]);

  const handleDeleteSlide = useCallback((slideId: string) => {
    const slides = presentation.slides;
    const index = slides.findIndex(slide => slide.id === slideId);
    if (index < 0) return;

    dispatch(removeSlides, [slideId]);
    if (slideId === selectedSlideId) {
      setSelectedSlideId(slides[index + 1]?.id ?? slides[index - 1]?.id);
    }
  }, [presentation.slides, selectedSlideId]);

  if (previewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => setPreviewMode(false)}
      />
    );
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar
        {...history}
        toolsRef={setTools}
        presentation={presentation}
        currentSlideId={selectedSlideId}
        onSelectSlide={setSelectedSlideId}
        onDeleteSlide={handleDeleteSlide}
      />
      <main className={styles.mainArea}>
        <SlideList 
          presentation={presentation} 
          selectedSlideId={selectedSlideId ?? undefined}
          onSelectSlide={setSelectedSlideId}
          onDeleteSlide={handleDeleteSlide}
        />
        {selectedSlide ? (<Workspace tools={tools} key={selectedSlide.id} slide={selectedSlide} />) : (<div className={styles.empty}>Добавьте слайд с помощью кнопки «+» справа</div>)}
      </main>
    </div>
  );
}

export default App;
