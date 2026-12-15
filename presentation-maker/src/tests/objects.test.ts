import { describe, expect, test } from 'vitest';
import {
    addImageObject,
    addTextObject,
    moveObject,
    removeObject,
    resizeObject,
    updateTextObjectStyle,
} from '../functions/objects.js';
import { createPresentation } from '../functions/presentation.js';
import { checkImmutable } from './checkImmutable.js';

const text = {
    content: 'Hello World!',
    x: 10,
    y: 20,
    width: 100,
    height: 100,
    fontFamily: 'sans-serif',
    fontSize: 14,
    fontColor: '#000000',
};

function emptySlide() {
    return createPresentation('Original', 'presentation').slides[0];
}

describe('Object', () => {
    test('adds text', () => {
        const result = checkImmutable(emptySlide(), (slide) => addTextObject(slide, 'object-1', text));
        expect(result.objects).toStrictEqual([{ type: 'text', ...text, id: 'object-1' }]);
    });

    test('adds an image', () => {
        const size = { width: 100, height: 100 };
        const position = { x: 10, y: 20 };
        const result = checkImmutable(emptySlide(), (slide) =>
            addImageObject(slide, 'object-2', 'photo.png', size, position),
        );
        expect(result.objects).toStrictEqual([
            {
                type: 'image',
                imageUrl: 'photo.png',
                ...size,
                ...position,
                id: 'object-2',
            },
        ]);
    });

    test('removes an object', () => {
        const slide = addTextObject(emptySlide(), 'object-3', text);
        const result = checkImmutable(slide, (slide) => removeObject(slide, slide.objects[0].id));
        expect(result.objects).toStrictEqual([]);
    });

    test('moves an object to zero coordinates', () => {
        const slide = addImageObject(emptySlide(), 'object-4', 'photo.png', {}, { x: 100, y: 50 });
        const result = checkImmutable(slide, (slide) =>
            moveObject(slide, slide.objects[0].id, { x: 0, y: 0 }),
        );
        expect(result.objects).toStrictEqual([{ ...slide.objects[0], x: 0, y: 0 }]);
    });

    test('resizes an object', () => {
        const slide = addTextObject(emptySlide(), 'object-5', text);
        const size = { width: 50, height: 60 };
        const result = checkImmutable(slide, (slide) => resizeObject(slide, slide.objects[0].id, size));
        expect(result.objects).toStrictEqual([{ ...slide.objects[0], ...size }]);
    });

    test('updates text style', () => {
        const slide = addTextObject(emptySlide(), 'object-6', text);
        const styles = { fontFamily: 'Roboto', fontSize: 11, fontColor: '#FF00FF' };
        const result = checkImmutable(slide, (slide) =>
            updateTextObjectStyle(slide, slide.objects[0].id, styles),
        );
        expect(result.objects).toStrictEqual([{ ...slide.objects[0], ...styles }]);
    });
});
