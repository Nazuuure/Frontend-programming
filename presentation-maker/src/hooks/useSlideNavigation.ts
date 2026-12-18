import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index.js';
import { removeSlides, setActiveSlide } from '../store/slices/presentationSlice.js';
import type { Presentation } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useSlideNavigation(presentation: Presentation | null, isPreviewMode: boolean) {
    const dispatch = useAppDispatch();
    const slides = presentation?.slides;
    const activeSlideId = useSelector((state: RootState) => state.presentation.activeSlideId);
    const selectedSlide = slides?.find((slide) => slide.id === activeSlideId);
    const handleSelectSlide = useCallback((slideId: string) => dispatch(setActiveSlide(slideId)), [dispatch]);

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
            if (target) handleSelectSlide(target.id);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPreviewMode, slides, selectedSlide, handleSelectSlide]);

    function handleDeleteSlide(slideId: string) {
        dispatch(removeSlides({ slideIds: [slideId] }));
    }

    return { selectedSlide, handleSelectSlide, handleDeleteSlide };
}
