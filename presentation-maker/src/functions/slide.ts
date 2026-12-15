import type { GradientAxis, GradientType, Slide } from '../types/slide.js';
import type { Presentation } from '../types/presentation.js';

function addSlide(presentation: Presentation, id: string): Presentation {
    return { ...presentation, slides: [...presentation.slides, { id, objects: [] }] };
}

function removeSlides(presentation: Presentation, slideIds: string[]): Presentation {
    const removedIds = new Set(slideIds);
    return { ...presentation, slides: presentation.slides.filter((slide) => !removedIds.has(slide.id)) };
}

function moveSlide(presentation: Presentation, slideId: string, newIndex: number): Presentation {
    const slides = [...presentation.slides];
    const index = slides.findIndex((slide) => slide.id === slideId);
    if (index < 0) return { ...presentation };
    const [slide] = slides.splice(index, 1);
    slides.splice(Math.max(0, newIndex), 0, slide);
    return { ...presentation, slides };
}

function duplicateSlide(presentation: Presentation, slideId: string, newId: string): Presentation {
    const slides = [...presentation.slides];
    const index = slides.findIndex((slide) => slide.id === slideId);
    if (index < 0) return { ...presentation };
    slides.splice(index + 1, 0, { ...slides[index], id: newId });
    return { ...presentation, slides };
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
    return {
        ...slide,
        background: {
            type: 'color',
            color,
        },
    };
}

function setSlideBackgroundImage(slide: Slide, imageUrl: string): Slide {
    return {
        ...slide,
        background: {
            type: 'image',
            url: imageUrl,
        },
    };
}

function setSlideBackgroundGradient(
    slide: Slide,
    colors: string[],
    angle = 0,
    gradientType?: GradientType,
    axis?: GradientAxis,
): Slide {
    return {
        ...slide,
        background: {
            type: 'gradient',
            ...(axis && { axis }),
            ...(gradientType && { gradientType }),
            colors,
            angle,
        },
    };
}

function clearSlideBackground(slide: Slide): Slide {
    const newSlide = {
        ...slide,
    };
    delete newSlide.background;
    return newSlide;
}

export {
    addSlide,
    removeSlides,
    moveSlide,
    duplicateSlide,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
};
