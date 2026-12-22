import type { Presentation } from '../types.js';
import { useState } from 'react';
import { usePdfExport } from './usePdfExport.js';
import { savePresentationToLocalStorage } from '../functions/storage.js';
import {
    addImageObject,
    addSlide,
    addTextObject,
    clearSelection,
    setPreviewMode,
    updatePresentationName,
} from '../store/slices/presentationSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useToolbar(presentation: Presentation, currentSlideId: string | undefined, userId: string) {
    const dispatch = useAppDispatch();
    const slide = presentation.slides.find((slide) => slide.id === currentSlideId);
    const { exportToPdf, isExporting } = usePdfExport();

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(presentation.name);

    const handleAddText = () => {
        if (!currentSlideId) {
            alert('Сначала выберите или добавьте слайд!');
            return;
        }
        dispatch(
            addTextObject({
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
            }),
        );
    };

    function handleUpload(imageUrl: string) {
        if (!currentSlideId) return;
        dispatch(
            addImageObject({
                slideId: currentSlideId,
                objectId: crypto.randomUUID(),
                imageUrl,
                size: { width: 300, height: 200 },
                coordinates: { x: 200, y: 150 },
            }),
        );
    }

    const handleOpenRename = () => {
        setName(presentation.name);
        setIsEditing(true);
    };

    const handleSaveName = () => {
        const nextName = name.trim();
        if (nextName && nextName !== presentation.name) {
            dispatch(updatePresentationName(nextName));
        }
        setIsEditing(false);
    };

    function handleAddSlide() {
        dispatch(addSlide(crypto.randomUUID()));
    }

    function handlePreview() {
        dispatch(clearSelection());
        dispatch(setPreviewMode(true));
    }

    function handleSavePresentation() {
        const saved = savePresentationToLocalStorage(presentation, userId);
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
        handlePreview,
        handleUpload,
        exportToPdf,
        isExporting,
        slide,
    };
}
