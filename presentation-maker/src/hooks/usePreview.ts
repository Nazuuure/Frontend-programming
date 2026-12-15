import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import { useState, useEffect, useCallback } from 'react';

export function usePreview(slideCount: number, onClose: () => void) {
    const [slideIndex, setSlideIndex] = useState(0);
    const [scale, setScale] = useState(1);
    const onNext = useCallback(
        () => setSlideIndex((index) => Math.min(index + 1, Math.max(0, slideCount - 1))),
        [slideCount],
    );
    const onPrev = useCallback(() => setSlideIndex((index) => Math.max(0, index - 1)), []);
    useEffect(() => {
        const calculateScale = () => {
            const scaleX = (window.innerWidth * 0.9) / SLIDE_WIDTH;
            const scaleY = (window.innerHeight * 0.85) / SLIDE_HEIGHT;

            setScale(Math.min(scaleX, scaleY));
        };

        calculateScale();
        window.addEventListener('resize', calculateScale);
        return () => window.removeEventListener('resize', calculateScale);
    }, []);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose();
            if (event.key === 'ArrowRight' || event.key === ' ') {
                event.preventDefault();
                onNext();
            }
            if (event.key === 'ArrowLeft') onPrev();
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, onNext, onPrev]);
    return { slideIndex, scale, onNext, onPrev };
}
