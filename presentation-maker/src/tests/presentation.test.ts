import { describe, test, expect } from 'vitest';
import {
    createPresentation,
    updatePresentationName,
    savePresentation,
    loadPresentation,
} from '../functions/presentation.js';
import { checkImmutable } from './checkImmutable.js';
import { createTestPresentation } from '../data.js';
import type { Presentation } from '../types.js';

describe('Presentation', () => {
    test('creates an independent presentation with one empty slide', () => {
        const first = createPresentation('My Presentation', 'presentation');
        expect(first.name).toBe('My Presentation');
        expect(first.slides).toHaveLength(1);
        expect(first.slides[0].objects).toEqual([]);
        const second = createPresentation('My Presentation', 'presentation');
        expect(second).toStrictEqual(first);
        expect(second.slides).not.toBe(first.slides);
        expect(second.slides[0].objects).not.toBe(first.slides[0].objects);
    });

    test('updates the name', () => {
        const original = createPresentation('Original', 'presentation');
        const result = checkImmutable(original, (presentation) =>
            updatePresentationName(presentation, 'Updated'),
        );
        expect(result).toStrictEqual({ ...original, name: 'Updated' });
    });

    test('serializes the presentation', () => {
        const original = createPresentation('Original', 'presentation');
        expect(checkImmutable(original, savePresentation)).toBe(JSON.stringify(original));
    });

    test('restores an independent presentation from JSON', () => {
        const original = createPresentation('Original', 'presentation');
        const result = loadPresentation(JSON.stringify(original));
        expect(result).toStrictEqual(original);
        expect(result.slides).not.toBe(original.slides);
    });

    test('сохраняет настройки градиента и объекты при загрузке из JSON', () => {
        const slide = createTestPresentation().slides[0];
        const original: Presentation = {
            id: 'demo',
            name: 'Доклад',
            slides: [
                {
                    ...slide,
                    background: {
                        type: 'gradient',
                        gradientType: 'radial',
                        colors: ['#ffffff', '#604de1'],
                        axis: { start: { x: 10, y: 30 }, end: { x: 80, y: 50 } },
                    },
                },
            ],
        };
        expect(loadPresentation(savePresentation(original))).toStrictEqual(original);
    });

    test('отклоняет некорректные названия, объекты, фоны и повторяющиеся идентификаторы', () => {
        const original = createTestPresentation();
        const slide = original.slides[0];
        const object = slide.objects[0];
        for (const name of [' ', 'А'.repeat(201)]) {
            expect(() => savePresentation({ ...original, name })).toThrow();
        }
        for (const slides of [
            [slide, slide],
            [{ ...slide, objects: [object, object] }],
            [{ ...slide, objects: [{ ...object, width: -1 }] }],
            [{ ...slide, background: { type: 'gradient', colors: ['#fff'] } }],
        ]) {
            expect(() => loadPresentation(JSON.stringify({ ...original, slides }))).toThrow();
        }
    });
});
