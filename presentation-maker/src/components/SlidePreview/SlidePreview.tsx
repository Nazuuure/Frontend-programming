import SlideView from '../SlideView/SlideView.js';
import type { Slide } from '../../types.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = {
    slide: Slide;
    slideCount: number;
    isSelected: boolean;
    onDelete: () => void;
    onSelect: () => void;
};

function SlidePreview({ slide, slideCount, isSelected, onSelect, onDelete }: SlidePreviewProps) {
    const PREVIEW_SCALE = 0.25;

    return (
        <div
            className={styles.slideBase}
            onContextMenu={(event) => {
                event.preventDefault();
                if (window.confirm('Удалить слайд №' + slideCount + '?')) onDelete();
            }}
        >
            <p className={styles.slideCount}>{slideCount}</p>
            <SlideView
                className={`${styles.slide} ${isSelected ? styles.active : ''}`}
                slide={slide}
                scale={PREVIEW_SCALE}
                onClick={onSelect}
            />
        </div>
    );
}

export default SlidePreview;
