import type { Presentation } from '../types.js';
import { useState } from 'react';
import { usePdfExport } from './usePdfExport.js';
import { dispatch } from '../editor.js';
import { updatePresentationName, addSlide } from '../types.js';
import { dispatchAddTextObject, dispatchAddImageObject } from '../functions/dispatchFunctions.js';
import { savePresentationToLocalStorage } from '../functions/storage.js';

export function useToolbar(
    presentation: Presentation,
    currentSlideId: string | undefined,
    onSelectSlide: (id: string) => void,
) {
    const slide = presentation.slides.find((slide) => slide.id === currentSlideId);
    const { exportToPdf, isExporting } = usePdfExport();

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(presentation.name);

    const handleAddText = () => {
        if (!currentSlideId) {
            alert('Сначала выберите или добавьте слайд!');
            return;
        }
        dispatch(dispatchAddTextObject, {
            slideId: currentSlideId,
            objectId: crypto.randomUUID(),
            options: {
                content: 'Новый текст',
                x: 100,
                y: 100,
                width: 200,
                height: 50,
                fontFamily: 'Arial',
                fontSize: 16,
                fontColor: '#000000',
            },
        });
    };

    function handleUpload(imageUrl: string) {
        if (!currentSlideId) return;
        dispatch(dispatchAddImageObject, {
            slideId: currentSlideId,
            objectId: crypto.randomUUID(),
            imageUrl,
            size: { width: 300, height: 200 },
            coordinates: { x: 200, y: 150 },
        });
    }

    const handleOpenRename = () => {
        setName(presentation.name);
        setIsEditing(true);
    };

    const handleSaveName = () => {
        if (name.trim() && name.trim() !== presentation.name) {
            dispatch(updatePresentationName, name.trim());
        }
        setIsEditing(false);
    };

    function handleAddSlide() {
        const id = crypto.randomUUID();
        dispatch(addSlide, id);
        onSelectSlide(id);
    }

    function handleSavePresentation() {
        const saved = savePresentationToLocalStorage(presentation);
        alert(saved ? 'Презентация успешно сохранена!' : 'Не удалось сохранить презентацию.');
    }

    return {
        isEditing,
        name,
        setName,
        setIsEditing,
        handleOpenRename,
        handleSaveName,
        handleAddText,
        handleAddSlide,
        handleSavePresentation,
        handleUpload,
        exportToPdf,
        isExporting,
        slide,
    };
}
