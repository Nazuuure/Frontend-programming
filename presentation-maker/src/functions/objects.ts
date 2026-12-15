import type { Slide, Point } from '../types/slide.js';
import type {
    SizeObjectOptions,
    TextObjectOptions,
    CoordinatesObjectOptions,
    TextStylesOptions,
} from '../types/objects.js';

function addTextObject(slide: Slide, id: string, options: TextObjectOptions = {}): Slide {
    return {
        ...slide,
        objects: [
            ...slide.objects,
            {
                type: 'text',
                content: options.content ?? 'add_text',
                fontFamily: options.fontFamily ?? 'Calibri, sans-serif',
                fontSize: options.fontSize ?? 18,
                fontColor: options.fontColor ?? '#000000',
                x: options.x ?? 0,
                y: options.y ?? 0,
                height: options.height ?? 10,
                width: options.width ?? 10,
                id,
            },
        ],
    };
}

function addImageObject(
    slide: Slide,
    id: string,
    imageUrl: string,
    size: SizeObjectOptions = {},
    coordinates: CoordinatesObjectOptions = {},
): Slide {
    return {
        ...slide,
        objects: [
            ...slide.objects,
            {
                type: 'image',
                imageUrl,
                x: coordinates.x ?? 0,
                y: coordinates.y ?? 0,
                height: size.height ?? 10,
                width: size.width ?? 10,
                id,
            },
        ],
    };
}

function removeObject(slide: Slide, objectId: string): Slide {
    return { ...slide, objects: slide.objects.filter((object) => object.id !== objectId) };
}

export function moveObjects(slide: Slide, objectIds: string[], delta: Point): Slide {
    const selected = new Set(objectIds);
    const objects = slide.objects.map((object) => {
        if (!selected.has(object.id)) return object;
        return { ...object, x: object.x + delta.x, y: object.y + delta.y };
    });
    return { ...slide, objects };
}

function moveObject(slide: Slide, objectId: string, coordinates: CoordinatesObjectOptions = {}): Slide {
    const objects = slide.objects.map((object) =>
        object.id === objectId
            ? { ...object, x: coordinates.x ?? object.x, y: coordinates.y ?? object.y }
            : object,
    );
    return { ...slide, objects };
}

function resizeObject(slide: Slide, objectId: string, size: SizeObjectOptions = {}): Slide {
    const objects = slide.objects.map((object) =>
        object.id === objectId
            ? { ...object, width: size.width ?? object.width, height: size.height ?? object.height }
            : object,
    );
    return { ...slide, objects };
}

export function updateTextObjectContent(slide: Slide, objectId: string, content: string): Slide {
    const objects = slide.objects.map((object) =>
        object.id === objectId && object.type === 'text' ? { ...object, content } : object,
    );
    return { ...slide, objects };
}

function updateTextObjectStyle(slide: Slide, objectId: string, newStyles: TextStylesOptions = {}): Slide {
    const updatedObjects = slide.objects.map((object) => {
        if (object.id === objectId && object.type === 'text') {
            return {
                ...object,
                fontFamily: newStyles.fontFamily ?? object.fontFamily,
                fontSize: newStyles.fontSize ?? object.fontSize,
                fontColor: newStyles.fontColor ?? object.fontColor,
            };
        }
        return object;
    });

    return {
        ...slide,
        objects: updatedObjects,
    };
}

export { addTextObject, addImageObject, removeObject, moveObject, resizeObject, updateTextObjectStyle };
