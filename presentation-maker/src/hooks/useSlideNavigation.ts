import { useEffect, useState } from 'react';
import type { Presentation } from '../types.js';
import { dispatch } from '../editor.js';
import { removeSlides } from '../functions/slide.js';
import { useHistoryUI } from './useHistoryUI.js';

export function useSlideNavigation(presentation: Presentation | null, isPreviewMode: boolean) {
    const slides = presentation?.slides;
    const [activeSlideId, setActiveSlideId] = useState<string | undefined>(slides?.[0]?.id);
    const selectedSlide = slides?.find((slide) => slide.id === activeSlideId) ?? slides?.[0];
    const history = useHistoryUI(setActiveSlideId);

    useEffect(() => {
        if (isPreviewMode || !slides || !selectedSlide) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select'))
                return;
            const next = event.key === 'ArrowDown' || event.key === 'ArrowRight';
            const previous = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
            if (!next && !previous) return;
            event.preventDefault();
            const index = slides.indexOf(selectedSlide);
            const target = slides[index + (next ? 1 : -1)];
            if (target) setActiveSlideId(target.id);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPreviewMode, slides, selectedSlide]);

    function handleDeleteSlide(slideId: string) {
        if (!slides) return;
        const index = slides.findIndex((slide) => slide.id === slideId);
        if (index < 0) return;
        dispatch(removeSlides, [slideId]);
        if (slideId === selectedSlide?.id) setActiveSlideId(slides[index + 1]?.id ?? slides[index - 1]?.id);
    }

    return { selectedSlide, setActiveSlideId, history, handleDeleteSlide };
}
