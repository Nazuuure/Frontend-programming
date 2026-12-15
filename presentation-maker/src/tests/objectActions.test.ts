import { expect, test } from 'vitest';
import { dispatch, getCanUndo, getState, setInitialState, undo } from '../editor.js';
import { createPresentation } from '../functions/presentation.js';
import { addTextObject } from '../functions/objects.js';
import {
    dispatchMoveObjects,
    dispatchRemoveObjects,
    dispatchUpdateTextObjectContent,
} from '../functions/dispatchFunctions.js';

function setup() {
    const presentation = createPresentation('Test', 'presentation');
    const slide = ['A', 'B', 'C'].reduce(
        (current, content, index) =>
            addTextObject(current, String(index), { content, x: index * 100, y: 50 }),
        presentation.slides[0],
    );
    setInitialState({ ...presentation, slides: [slide] });
    const objectIds = [slide.objects[0].id, slide.objects[2].id];
    return { slide, params: { slideId: slide.id, objectIds } };
}

test('moving a group keeps the other objects and takes one undo step', () => {
    const { slide, params } = setup();
    dispatch(dispatchMoveObjects, { ...params, delta: { x: 10, y: -20 } });
    const objects = getState()!.slides[0].objects;
    expect(objects.map(({ x, y }) => [x, y])).toEqual([
        [10, 30],
        [100, 50],
        [210, 30],
    ]);
    expect(objects[1]).toBe(slide.objects[1]);
    undo();
    expect(getState()!.slides[0].objects[0].x).toBe(0);
    expect(getCanUndo()).toBe(false);
});

test('one undo restores the entire deleted group in order', () => {
    const { slide, params } = setup();
    dispatch(dispatchRemoveObjects, params);
    expect(getState()!.slides[0].objects).toEqual([slide.objects[1]]);
    undo();
    expect(getState()!.slides[0].objects.map((obj) => obj.id)).toEqual([
        params.objectIds[0],
        slide.objects[1].id,
        params.objectIds[1],
    ]);
    expect(getCanUndo()).toBe(false);
});

test('editing text leaves the old content and other objects intact', () => {
    const { slide } = setup();
    dispatch(dispatchUpdateTextObjectContent, {
        slideId: slide.id,
        objectId: slide.objects[0].id,
        content: 'Updated',
    });
    const objects = getState()!.slides[0].objects;
    expect(objects[0]).toMatchObject({ content: 'Updated' });
    expect(objects[1]).toBe(slide.objects[1]);
    expect(slide.objects[0]).toMatchObject({ content: 'A' });
});
