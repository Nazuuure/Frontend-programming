import type { GradientAxis, GradientType, Slide } from "../types/slide.js"
import type { Presentation } from "../types/presentation.js"

function generateSlideId(parentId: string): string {
  const randomPart = Math.random().toString(36).substring(0, 8)
  return `${parentId}-${randomPart}`
}

function addSlide(presentation: Presentation): Presentation {
    const newSlide: Slide = {
        id: generateSlideId(presentation.id),
        objects: []
    }
    
    return {
        ...presentation,
        slides: [
            ...(presentation.slides || []),
            newSlide
        ]
    }
}

function removeSlides(presentation: Presentation, slideIds: string[]): Presentation {
    if (!presentation.slides || slideIds.length == 0) {
        return { ...presentation };
    }

    const slideIdSet = new Set(slideIds)
    const filteredSlides = presentation.slides.filter(slide => !slideIdSet.has(slide.id));

    return {
        ...presentation,
        slides: filteredSlides.length > 0 ? filteredSlides : []
    }
}

function moveSlide(presentation: Presentation, slideId: string, newIndex: number): Presentation {
    if (!presentation.slides) {
        return { ...presentation }
    }

    const currentSlideIndex = presentation.slides.findIndex(slide => slide.id == slideId);
    
    if (currentSlideIndex == -1) {
        return { ...presentation }
    }

    const maxIndex = presentation.slides.length - 1;
    const validNewIndex = Math.max(0, Math.min(newIndex, maxIndex));

    if (currentSlideIndex == validNewIndex) {
        return { ...presentation }
    }

    const slidesCopy = [...presentation.slides];
    const [movedSlide] = slidesCopy.splice(currentSlideIndex, 1);

    if (!movedSlide) {
        return { ...presentation }
    }

    slidesCopy.splice(validNewIndex, 0, movedSlide);

    return {
        ...presentation,
        slides: slidesCopy,
    }
}

function duplicateSlide(presentation: Presentation, slideId: string): Presentation {
    if (!presentation.slides) {
        return { ...presentation }
    }

    const slidesCopy = [...presentation.slides];
    const currentSlideIndex = slidesCopy.findIndex(slide => slide.id === slideId);
    const currentSlideId = slidesCopy[currentSlideIndex]?.id;
    if (currentSlideId && slidesCopy[currentSlideIndex]?.objects) {
        const currentSlideCopy = {
            ...slidesCopy[currentSlideIndex],
            id: generateSlideId(currentSlideId),
        };

        slidesCopy.splice(currentSlideIndex + 1, 0, currentSlideCopy)
        return {
            ...presentation,
            slides: slidesCopy
        };
    }
    return { ...presentation }
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
    return {
        ...slide,
        background: {
            type: "color",
            color: color
        }
    }
}

function setSlideBackgroundImage(slide: Slide, imageUrl: string): Slide {
    return {
        ...slide,
        background: {
            type: "image",
            url: imageUrl
        }
    }
}

function setSlideBackgroundGradient(slide: Slide, colors: string[], angle = 0, gradientType?: GradientType, axis?: GradientAxis): Slide {
    return {
        ...slide,
        background: {
            type: "gradient",
            ...(axis && { axis }),
            ...(gradientType && { gradientType }),
            colors: colors,
            angle: angle
        }
    }
}

function clearSlideBackground(slide: Slide): Slide {
    const newSlide = {
        ...slide
    }
    delete newSlide.background
    return newSlide;
}

export { 
    generateSlideId,
    addSlide,
    removeSlides,
    moveSlide,
    duplicateSlide,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground
}
