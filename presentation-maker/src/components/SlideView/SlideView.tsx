import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../../constants.js';
import type { Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import { getBackgroundStyle } from '../../functions/background.js';
import styles from './SlideView.module.css';

type SlideViewProps = { slide: Slide; scale?: number; className?: string; onClick?: () => void };

export default function SlideView({ slide, scale = 1, className = '', onClick }: SlideViewProps) {
    return (
        <div
            className={styles.slide + ' ' + className}
            style={{
                ...getBackgroundStyle(slide.background),
                width: SLIDE_WIDTH * scale,
                height: SLIDE_HEIGHT * scale,
            }}
            onClick={onClick}
        >
            {slide.objects.map((object) => (
                <SlideObject key={object.id} object={object} scale={scale} readOnly />
            ))}
        </div>
    );
}
