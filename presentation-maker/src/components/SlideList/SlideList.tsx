import { useAppDispatch } from '../../store/hooks.js';
import { setActiveSlide, removeSlides } from '../../store/slices/presentationSlice.js';
import type { Presentation } from '../../types.js';
import styles from './SlideList.module.css';
import SlidePreview from '../SlidePreview/SlidePreview.js';

type SlideListProps = {
    presentation: Presentation;
    selectedSlideId: string | undefined;
}

function SlideList({ presentation, selectedSlideId }: SlideListProps) {
  const dispatch = useAppDispatch();
  return (
    <div className={styles.slideList}>
      {
        presentation.slides.map((slide, index) => (
          <SlidePreview
            key={slide.id ?? index}
            slide={slide}
            slideCount={index + 1}
            isSelected={slide.id === selectedSlideId}
            onDelete={() => dispatch(removeSlides({ slideIds: [slide.id] }))}
            onSelect={() => dispatch(setActiveSlide(slide.id))}
          />
        ))
      }
    </div>
  );
}

export default SlideList;