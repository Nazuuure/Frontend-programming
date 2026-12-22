import SlideView from '../SlideView/SlideView.js';
import { usePreview } from '../../hooks/usePreview.js';
import type { Presentation } from '../../types.js';
import Button from '../Button/Button.js';
import styles from './PreviewOverlay.module.css';

type PreviewOverlayProps = {
    presentation: Presentation;
    onClose: () => void;
};

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
    const { slideIndex, scale, onNext, onPrev } = usePreview(presentation.slides.length, onClose);
    const currentSlide = presentation.slides[slideIndex];
    if (!currentSlide) {
        return (
            <div className={styles.overlay}>
                <div className={styles.noSlides}>Нет слайдов для показа</div>
                <Button onClick={onClose}>Закрыть</Button>
            </div>
        );
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.topBar}>
                <div className={styles.counter}>
                    {presentation.name} · Слайд {slideIndex + 1} из {presentation.slides.length}
                </div>
                <div className={styles.controls}>
                    <Button aria-label="Назад" onClick={onPrev} disabled={slideIndex === 0}>
                        {'<'}
                    </Button>
                    <Button onClick={onClose}>Закрыть</Button>
                    <Button
                        aria-label="Далее"
                        onClick={onNext}
                        disabled={slideIndex === presentation.slides.length - 1}
                    >
                        {'>'}
                    </Button>
                </div>
            </div>

            <div className={styles.slideContainer}>
                <SlideView slide={currentSlide} scale={scale} className={styles.fullscreenSlide} />
            </div>
        </div>
    );
}

export default PreviewOverlay;
