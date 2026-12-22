import type { Presentation } from '../types.js';
import { savePresentation, loadPresentation } from './presentation.js';

const LOCAL_STORAGE_KEY = 'presentation_maker_data';

function savePresentationToLocalStorage(presentation: Presentation, userId: string): boolean {
    try {
        const jsonString = savePresentation(presentation);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}:${userId}`, jsonString);
        return true;
    } catch (error) {
        console.error('Ошибка при сохранении презентации: ', error);
        return false;
    }
}

function loadPresentationFromLocalStorage(userId: string): Presentation | null {
    try {
        const savedData = localStorage.getItem(`${LOCAL_STORAGE_KEY}:${userId}`);
        if (!savedData) return null;

        return loadPresentation(savedData);
    } catch (error) {
        console.error('Ошибка при загрузке презентации: ', error);
        return null;
    }
}

export { savePresentationToLocalStorage, loadPresentationFromLocalStorage };
