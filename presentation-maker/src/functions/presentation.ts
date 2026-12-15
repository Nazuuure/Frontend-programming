import type { Presentation } from '../types/presentation.js';

function createPresentation(name: string, id: string): Presentation {
    return { id, name, slides: [{ id: id + '-1', objects: [] }] };
}

function updatePresentationName(presentation: Presentation, name: string): Presentation {
    return {
        ...presentation,
        name,
    };
}

function savePresentation(presentation: Presentation): string {
    return JSON.stringify(presentation);
}

function loadPresentation(json: string): Presentation {
    return JSON.parse(json);
}

export { createPresentation, updatePresentationName, savePresentation, loadPresentation };
