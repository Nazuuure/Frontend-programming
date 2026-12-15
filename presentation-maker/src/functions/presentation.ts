import type { Presentation } from "../types/presentation.js";
import type { Slide } from "../types/slide.js";
import { generateSlideId } from "./slide.js";

function generatePresentationId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(0, 16);
  return `${timestamp}-${randomPart}`;
}

function createPresentation(name: string): Presentation {
    const presentationId: string = generatePresentationId();
    const newPresentation: Presentation = {
        id: presentationId,
        name: name,
        slides: []
    };
    const defaultPresentationSlide: Slide = {
        id: generateSlideId(presentationId),
        objects: []
    };

    return {
        ...newPresentation,
        slides: [defaultPresentationSlide]
    };
}

function updatePresentationName(presentation: Presentation, name: string): Presentation {
    return {
        ...presentation,
        name: name,
    };
}

function savePresentation(presentation: Presentation): string {
    return JSON.stringify(presentation)
}

function loadPresentation(json: string): Presentation {
    return JSON.parse(json)
}

export { 
    generatePresentationId,  
    createPresentation, 
    updatePresentationName, 
    savePresentation, 
    loadPresentation 
};