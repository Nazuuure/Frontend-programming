import type { Presentation } from '../types.js';
import { useState } from 'react';
import { usePdfExport } from './usePdfExport.js';
import { NameSchema } from '../schemas/presentation.js';
import {
    addImageObject,
    addSlide,
    addTextObject,
    clearSelection,
    setPreviewMode,
    updatePresentationName,
} from '../store/slices/presentationSlice.js';
import { showToast } from '../store/slices/toastSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useToolbar(presentation: Presentation, currentSlideId: string | undefined) {
    const dispatch = useAppDispatch();
    const slide = presentation.slides.find((slide) => slide.id === currentSlideId);
    const { exportToPdf, isExporting } = usePdfExport();

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(presentation.name);

    const handleAddText = () => {
        if (!currentSlideId) {
            dispatch(showToast({ type: 'error', message: 'Сначала выберите или добавьте слайд' }));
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
        const nextName = NameSchema.safeParse(name);
        if (!nextName.success) {
            dispatch(
                showToast({ type: 'error', message: 'Название должно содержать от 1 до 200 символов.' }),
            );
            return;
        }
        if (nextName.data !== presentation.name) {
            dispatch(updatePresentationName(nextName.data));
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

    return {
        isEditing,
        name,
        setName,
        setIsEditing,
        handleOpenRename,
        handleSaveName,
        handleAddText,
        handleAddSlide,
        handlePreview,
        handleUpload,
        exportToPdf,
        isExporting,
        slide,
    };
}
