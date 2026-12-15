import type { Presentation } from '../types.js';
import { savePresentation, loadPresentation } from './presentation.js';

const LOCAL_STORAGE_KEY = 'presentation_maker_data';

function savePresentationToLocalStorage(presentation: Presentation): boolean {
    try {
        const jsonString = savePresentation(presentation);
        localStorage.setItem(LOCAL_STORAGE_KEY, jsonString);
        return true;
    } catch (error) {
        console.error('Ошибка при сохранении презентации: ', error);
        return false;
    }
}

function loadPresentationFromLocalStorage(): Presentation | null {
    try {
        const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (!savedData) return null;

        return loadPresentation(savedData);
    } catch (error) {
        console.error('Ошибка при загрузке презентации: ', error);
        return null;
    }
}

export { savePresentationToLocalStorage, loadPresentationFromLocalStorage };
