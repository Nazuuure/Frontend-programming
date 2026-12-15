import { useCallback, useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from './store/index.js';
import { useAppDispatch } from './store/hooks.js';
import { setActiveSlide, setPreviewMode } from './store/slices/presentationSlice.js';
import Toolbar from './components/Toolbar/Toolbar.js';
import SlideList from './components/SlideList/SlideList.js';
import Workspace from './components/Workspace/Workspace.js';
import PreviewOverlay from './components/PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';
import { dispatch as editWithHistory } from './editor.js';
import { removeSlides } from './functions/slide.js';
import { useHistoryUI } from './hooks/useHistoryUI.js';

function App() {
  const dispatch = useAppDispatch();
  const presentation = useSelector((state: RootState) => state.presentation.presentation);
  const activeId = useSelector((state: RootState) => state.presentation.activeSlideId);
  const previewMode = useSelector((state: RootState) => state.presentation.isPreviewMode);
  const slides = presentation?.slides;
  const selectedSlide = slides?.find(slide => slide.id === activeId);
  const selectedSlideId = selectedSlide?.id;
  const setSelectedSlideId = useCallback((id: string | undefined) => {
    if (id !== undefined) dispatch(setActiveSlide(id));
  }, [dispatch]);
  const history = useHistoryUI(setSelectedSlideId);

  const [tools, setTools] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (previewMode || !slides) return;

    const directionSlide = (direction: 'next' | 'prev') => {
      if (!selectedSlideId || slides.length <= 1) return;

      const currentIndex = slides.findIndex(s => s.id === selectedSlideId);
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;
      if (direction === 'next' && currentIndex < slides.length - 1) {
        nextIndex = currentIndex + 1;
      } else if (direction === 'prev' && currentIndex > 0) {
        nextIndex = currentIndex - 1;
      }

      if (nextIndex !== currentIndex) {
        setSelectedSlideId(slides[nextIndex].id);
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
  }, [selectedSlideId, slides, previewMode, setSelectedSlideId]);

  if (!presentation) return <div>Загрузка...</div>;

  if (previewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => dispatch(setPreviewMode(false))}
      />
    );
  }

  function handleDeleteSlide(slideId: string) {
    if (!slides) return;
    const index = slides.findIndex(slide => slide.id === slideId);
    if (index < 0) return;

    editWithHistory(removeSlides, [slideId]);
    if (slideId === selectedSlideId) {
      setSelectedSlideId(slides[index + 1]?.id ?? slides[index - 1]?.id);
    }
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
      <div className={styles.mainArea}>
        <SlideList 
          presentation={presentation} 
          selectedSlideId={selectedSlideId ?? undefined}
          onSelectSlide={setSelectedSlideId}
          onDeleteSlide={handleDeleteSlide}
        />
        {selectedSlide ? (<Workspace tools={tools} key={selectedSlide.id} slide={selectedSlide} />) : (<div className={styles.empty}>Добавьте слайд с помощью кнопки «+» справа</div>)}
      </div>
    </div>
  );
}

export default App;
