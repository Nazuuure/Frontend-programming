import type { Presentation } from '../../types.js';
import styles from './SlideList.module.css';
import SlidePreview from '../SlidePreview/SlidePreview.js';

type SlideListProps = {
    presentation: Presentation;
    selectedSlideId: string | undefined;
    onDeleteSlide: (id: string) => void;
    onSelectSlide: (id: string) => void;
};

function SlideList({ presentation, selectedSlideId, onSelectSlide, onDeleteSlide }: SlideListProps) {
    return (
        <nav
            className={styles.slideList}
            aria-label="Слайды"
            title="Alt+↑ и Alt+↓ — изменить порядок слайдов"
        >
            {presentation.slides.map((slide, index) => (
                <SlidePreview
                    key={slide.id}
                    slide={slide}
                    slideCount={index + 1}
                    isSelected={slide.id === selectedSlideId}
                    onDelete={() => onDeleteSlide(slide.id)}
                    onSelect={() => onSelectSlide(slide.id)}
                />
            ))}
        </nav>
    );
}

export default SlideList;
