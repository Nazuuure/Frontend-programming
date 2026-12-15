import { useCallback, useEffect, useState } from 'react';
import type { Slide } from '../types.js';
import { dispatch } from '../editor.js';
import { dispatchRemoveObjects } from '../functions/dispatchFunctions.js';

export function useSelection(slide: Slide) {
    const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);
    // Отмена вставки и повтор удаления могут убрать выделенный объект.
    const existingIds = selectedObjectIds.filter((id) => slide.objects.some((obj) => obj.id === id));
    if (existingIds.length !== selectedObjectIds.length) setSelectedObjectIds(existingIds);
    const selectedObject =
        selectedObjectIds.length === 1
            ? slide.objects.find((obj) => obj.id === selectedObjectIds[0])
            : undefined;

    const handleSelect = useCallback((objectId: string, shiftKey: boolean) => {
        if (!shiftKey) {
            setSelectedObjectIds([objectId]);
            return;
        }

        setSelectedObjectIds((ids) =>
            ids.includes(objectId) ? ids.filter((id) => id !== objectId) : [...ids, objectId],
        );
    }, []);

    useEffect(() => {
        if (!selectedObjectIds.length) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
                return;
            }

            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                dispatch(dispatchRemoveObjects, { slideId: slide.id, objectIds: selectedObjectIds });
                setSelectedObjectIds([]);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedObjectIds, slide.id]);

    const handleWorkspaceClick = useCallback((event: React.MouseEvent) => {
        if (event.target === event.currentTarget) setSelectedObjectIds([]);
    }, []);

    return { selectedObjectIds, selectedObject, handleSelect, handleWorkspaceClick };
}
