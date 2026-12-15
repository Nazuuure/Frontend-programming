import type { GradientAxis, GradientType, Presentation, Slide } from '../types.js';
import {
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
} from './slide.js';
import {
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    moveObjects,
    resizeObject,
    updateTextObjectContent,
    updateTextObjectStyle,
} from './objects.js';
import type {
    TextObjectOptions,
    SizeObjectOptions,
    CoordinatesObjectOptions,
    TextStylesOptions,
} from '../types.js';

function updateSlideInPresentation(
    presentation: Presentation,
    slideId: string,
    updateFn: (slide: Slide) => Slide,
): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map((slide) => (slide.id === slideId ? updateFn(slide) : slide)),
    };
}

function dispatchAddTextObject(
    presentation: Presentation,
    params: { slideId: string; objectId: string; options?: TextObjectOptions },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        addTextObject(slide, params.objectId, params.options),
    );
}

function dispatchAddImageObject(
    presentation: Presentation,
    params: {
        slideId: string;
        objectId: string;
        imageUrl: string;
        size?: SizeObjectOptions;
        coordinates?: CoordinatesObjectOptions;
    },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        addImageObject(slide, params.objectId, params.imageUrl, params.size, params.coordinates),
    );
}

function dispatchRemoveObject(
    presentation: Presentation,
    params: { slideId: string; objectId: string },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        removeObject(slide, params.objectId),
    );
}

function dispatchMoveObject(
    presentation: Presentation,
    params: { slideId: string; objectId: string; newCoordinates?: CoordinatesObjectOptions },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        moveObject(slide, params.objectId, params.newCoordinates),
    );
}

export function dispatchRemoveObjects(
    presentation: Presentation,
    params: { slideId: string; objectIds: string[] },
): Presentation {
    const removedIds = new Set(params.objectIds);
    return updateSlideInPresentation(presentation, params.slideId, (slide) => ({
        ...slide,
        objects: slide.objects.filter((object) => !removedIds.has(object.id)),
    }));
}

export function dispatchMoveObjects(
    presentation: Presentation,
    params: { slideId: string; objectIds: string[]; delta: { x: number; y: number } },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => {
        return moveObjects(slide, params.objectIds, params.delta);
    });
}

export function dispatchUpdateTextObjectContent(
    presentation: Presentation,
    params: { slideId: string; objectId: string; content: string },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        updateTextObjectContent(slide, params.objectId, params.content),
    );
}

function dispatchResizeObject(
    presentation: Presentation,
    params: { slideId: string; objectId: string; newSizes?: SizeObjectOptions },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        resizeObject(slide, params.objectId, params.newSizes),
    );
}

function dispatchUpdateTextObjectStyle(
    presentation: Presentation,
    params: { slideId: string; objectId: string; newStyles?: TextStylesOptions },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        updateTextObjectStyle(slide, params.objectId, params.newStyles),
    );
}

function dispatchSetSlideBackgroundColor(
    presentation: Presentation,
    params: { slideId: string; color: string },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        setSlideBackgroundColor(slide, params.color),
    );
}

function dispatchSetSlideBackgroundImage(
    presentation: Presentation,
    params: { slideId: string; imageUrl: string },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        setSlideBackgroundImage(slide, params.imageUrl),
    );
}

function dispatchSetSlideBackgroundGradient(
    presentation: Presentation,
    params: {
        slideId: string;
        colors: string[];
        angle?: number;
        gradientType?: GradientType;
        axis?: GradientAxis;
    },
): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) =>
        setSlideBackgroundGradient(slide, params.colors, params.angle, params.gradientType, params.axis),
    );
}

function dispatchClearSlideBackground(presentation: Presentation, params: { slideId: string }): Presentation {
    return updateSlideInPresentation(presentation, params.slideId, (slide) => clearSlideBackground(slide));
}

export {
    dispatchAddTextObject,
    dispatchAddImageObject,
    dispatchRemoveObject,
    dispatchMoveObject,
    dispatchResizeObject,
    dispatchUpdateTextObjectStyle,
    dispatchSetSlideBackgroundColor,
    dispatchSetSlideBackgroundImage,
    dispatchSetSlideBackgroundGradient,
    dispatchClearSlideBackground,
};
