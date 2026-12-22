import type { Presentation } from '../types.js';
import { loadPresentation } from './presentation.js';

const LOCAL_STORAGE_KEY = 'presentation_maker_data';

export function loadPresentationFromLocalStorage(userId: string): Presentation | null {
    try {
        const savedData = localStorage.getItem(`${LOCAL_STORAGE_KEY}:${userId}`);
        if (!savedData) return null;

        return loadPresentation(savedData);
    } catch (error) {
        console.error('Ошибка при загрузке презентации: ', error);
        return null;
    }
}
