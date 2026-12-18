import { moveObjects } from '../functions/objects.js';
import { useCallback, useState } from 'react';
import { useSelection } from './useSelection.js';
import { useDrag } from './useDrag.js';
import { useSlideScale } from './useSlideScale.js';
import type { GradientBackground, Slide } from '../types.js';
import { resizeObject, updateTextObjectContent } from '../store/slices/presentationSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useWorkspace(slide: Slide) {
    const dispatch = useAppDispatch();
    const [preview, setPreview] = useState<GradientBackground | null>(null);
    const { workspace, scale } = useSlideScale();
    const { selectedObjectIds, selectedObject, handleSelect, handleWorkspaceClick } = useSelection(slide);
    const { slideRef, offset, handleDragStart, handleMouseDownCapture, handleClickCapture } = useDrag(
        slide,
        selectedObjectIds,
        scale,
    );

    const handleResizeEnd = useCallback(
        (objectId: string, width: number, height: number) => {
            dispatch(resizeObject({ slideId: slide.id, objectId, newSizes: { width, height } }));
        },
        [dispatch, slide.id],
    );

    const handleTextChange = useCallback(
        (objectId: string, content: string) => {
            dispatch(updateTextObjectContent({ slideId: slide.id, objectId, content }));
        },
        [dispatch, slide.id],
    );

    const background = selectedObjectIds.length ? slide.background : (preview ?? slide.background);
    const objects = offset ? moveObjects(slide, selectedObjectIds, offset).objects : slide.objects;

    return {
        background,
        objects,
        setPreview,
        workspace,
        scale,
        selectedObjectIds,
        selectedObject,
        handleSelect,
        handleWorkspaceClick,
        slideRef,
        handleDragStart,
        handleMouseDownCapture,
        handleClickCapture,
        handleResizeEnd,
        handleTextChange,
    };
}
