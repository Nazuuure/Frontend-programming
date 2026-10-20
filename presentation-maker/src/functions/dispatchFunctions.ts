import type { Presentation, Slide } from "../types.js";
import {
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground
} from "./slide.js"; 
import {
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    resizeObject,
    updateTextObjectStyle,
} from "./objects.js";
import type { 
    TextObjectOptions, 
    SizeObjectOptions, 
    CoordinatesObjectOptions, 
    TextStylesOptions 
} from '../types.js';

function updateSlideInPresentation(
    presentation: Presentation, 
    slideId: string, 
    updateFn: (slide: Slide) => Slide
): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map(slide => 
            slide.id === slideId ? updateFn(slide) : slide
        )
    };
}

export function dispatchAddTextObject(
    presentation: Presentation, 
    params: { slideId: string; options?: TextObjectOptions }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        addTextObject(slide, params.options)
    );
}

export function dispatchAddImageObject(
    presentation: Presentation, 
    params: { slideId: string; imageUrl: string; size?: SizeObjectOptions; coordinates?: CoordinatesObjectOptions }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        addImageObject(slide, params.imageUrl, params.size, params.coordinates)
    );
}

export function dispatchRemoveObject(
    presentation: Presentation, 
    params: { slideId: string; objectId: string }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        removeObject(slide, params.objectId)
    );
}

export function dispatchMoveObject(
    presentation: Presentation, 
    params: { slideId: string; objectId: string; newCoordinates?: CoordinatesObjectOptions }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        moveObject(slide, params.objectId, params.newCoordinates)
    );
}

export function dispatchResizeObject(
    presentation: Presentation, 
    params: { slideId: string; objectId: string; newSizes?: SizeObjectOptions }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        resizeObject(slide, params.objectId, params.newSizes)
    );
}

export function dispatchUpdateTextObjectStyle(
    presentation: Presentation, 
    params: { slideId: string; objectId: string; newStyles?: TextStylesOptions }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        updateTextObjectStyle(slide, params.objectId, params.newStyles)
    );
}

export function dispatchSetSlideBackgroundColor(
    presentation: Presentation, 
    params: { slideId: string; color: string }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        setSlideBackgroundColor(slide, params.color)
    );
}

export function dispatchSetSlideBackgroundImage(
    presentation: Presentation, 
    params: { slideId: string; imageUrl: string }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        setSlideBackgroundImage(slide, params.imageUrl)
    );
}

export function dispatchSetSlideBackgroundGradient(
    presentation: Presentation, 
    params: { slideId: string; colors: string[]; angle?: number }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        setSlideBackgroundGradient(slide, params.colors, params.angle)
    );
}

export function dispatchClearSlideBackground(
    presentation: Presentation, 
    params: { slideId: string }
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => 
        clearSlideBackground(slide)
    );
}

export * from "./dispatchFunctions.js"
