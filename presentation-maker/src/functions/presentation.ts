import type { Presentation } from '../types/presentation.js';
import { PresentationSchema } from '../schemas/presentation.js';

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
    return JSON.stringify(PresentationSchema.parse(presentation));
}

function loadPresentation(json: string): Presentation {
    return PresentationSchema.parse(JSON.parse(json));
}

export { createPresentation, updatePresentationName, savePresentation, loadPresentation };
