import { useSlideScale } from '../../hooks/useSlideScale.js';
import { useThumbnail } from '../../hooks/useThumbnail.js';
import type { PresentationInfo } from '../../types.js';
import SlideView from '../SlideView/SlideView.js';
import styles from './SlideThumbnail.module.css';

export default function SlideThumbnail({ item }: { item: PresentationInfo }) {
    const { workspace, scale } = useSlideScale();
    const { src, slide } = useThumbnail(item);

    return (
        <div ref={workspace} className={styles.frame}>
            {src && <img className={styles.image} src={src} alt="" />}
            {slide && <SlideView slide={slide} scale={scale} />}
            {!item.slide_count && <span>Нет слайдов</span>}
            {item.slide_count > 1 && <span className={styles.count}>+{item.slide_count - 1}</span>}
        </div>
    );
}
