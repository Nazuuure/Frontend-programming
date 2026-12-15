import { useEffect, useState } from 'react';
import type { Presentation } from '../types.js';
import { dispatch, getPreviewMode } from '../editor.js';
import { removeSlides } from '../functions/slide.js';
import { useHistoryUI } from './useHistoryUI.js';

export function useSlideNavigation(presentation: Presentation) {
    const { slides } = presentation;
    const [activeSlideId, setActiveSlideId] = useState<string | undefined>(slides[0]?.id);
    const selectedSlide = slides.find((slide) => slide.id === activeSlideId) ?? slides[0];
    const history = useHistoryUI(setActiveSlideId);
    const previewMode = getPreviewMode();
    useEffect(() => {
        if (previewMode || !selectedSlide) return;
        function handleKeyDown(event: KeyboardEvent) {
            if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select'))
                return;
            const next = event.key === 'ArrowDown' || event.key === 'ArrowRight';
            const previous = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
            if (!next && !previous) return;
            event.preventDefault();
            const index = slides.indexOf(selectedSlide);
            const target = slides[index + (next ? 1 : -1)];
            if (target) setActiveSlideId(target.id);
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [previewMode, slides, selectedSlide]);

    function handleDeleteSlide(slideId: string) {
        const index = slides.findIndex((slide) => slide.id === slideId);
        if (index < 0) return;
        dispatch(removeSlides, [slideId]);
        if (slideId === selectedSlide?.id) setActiveSlideId(slides[index + 1]?.id ?? slides[index - 1]?.id);
    }

    return { selectedSlide, setActiveSlideId, history, previewMode, handleDeleteSlide };
}
