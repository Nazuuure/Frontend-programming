import { describe, test, expect } from 'vitest';
import {
    createPresentation,
    updatePresentationName,
    savePresentation,
    loadPresentation,
} from '../functions/presentation.js';
import { checkImmutable } from './checkImmutable.js';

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
});
