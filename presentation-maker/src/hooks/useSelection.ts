import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index.js';
import {
    clearSelection,
    removeObjects,
    selectObject,
    toggleSelectObject,
} from '../store/slices/presentationSlice.js';
import type { Slide } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useSelection(slide: Slide) {
    const dispatch = useAppDispatch();
    const selectedObjectIds = useSelector((state: RootState) => state.presentation.selectedObjectIds);
    const selectedObject =
        selectedObjectIds.length === 1
            ? slide.objects.find((obj) => obj.id === selectedObjectIds[0])
            : undefined;

    const handleSelect = useCallback(
        (objectId: string, shiftKey: boolean) => {
            dispatch(shiftKey ? toggleSelectObject(objectId) : selectObject(objectId));
        },
        [dispatch],
    );

    useEffect(() => {
        if (!selectedObjectIds.length) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
                return;
            }

            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                dispatch(removeObjects({ slideId: slide.id, objectIds: selectedObjectIds }));
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [dispatch, selectedObjectIds, slide.id]);

    const handleWorkspaceClick = useCallback(
        (event: React.MouseEvent) => {
            if (event.target === event.currentTarget) dispatch(clearSelection());
        },
        [dispatch],
    );

    return { selectedObjectIds, selectedObject, handleSelect, handleWorkspaceClick };
}
