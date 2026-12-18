import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectActiveSlide } from '../store/selectors.js';
import { moveSlide, removeSlides, setActiveSlide } from '../store/slices/presentationSlice.js';
import type { Presentation } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useSlideNavigation(presentation: Presentation | null, isPreviewMode: boolean) {
    const dispatch = useAppDispatch();
    const slides = presentation?.slides;
    const selectedSlide = useSelector(selectActiveSlide);
    const handleSelectSlide = useCallback((slideId: string) => dispatch(setActiveSlide(slideId)), [dispatch]);

    useEffect(() => {
        if (isPreviewMode || !slides || !selectedSlide) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select'))
                return;
            const next = event.key === 'ArrowDown' || event.key === 'ArrowRight';
            const previous = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
            if (!next && !previous) return;
            if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
            event.preventDefault();
            const targetIndex = slides.indexOf(selectedSlide) + (next ? 1 : -1);
            const target = slides[targetIndex];
            if (!target) return;

            if (event.altKey) dispatch(moveSlide({ slideId: selectedSlide.id, newIndex: targetIndex }));
            else handleSelectSlide(target.id);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [dispatch, isPreviewMode, slides, selectedSlide, handleSelectSlide]);

    function handleDeleteSlide(slideId: string) {
        dispatch(removeSlides({ slideIds: [slideId] }));
    }

    return { selectedSlide, handleSelectSlide, handleDeleteSlide };
}
