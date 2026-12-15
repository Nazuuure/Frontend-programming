import { moveObjects } from '../functions/objects.js';
import { useCallback, useState } from 'react';
import { useSelection } from './useSelection.js';
import { useDrag } from './useDrag.js';
import { useSlideScale } from './useSlideScale.js';
import type { GradientBackground, Slide } from '../types.js';
import { dispatch } from '../editor.js';
import { dispatchResizeObject, dispatchUpdateTextObjectContent } from '../functions/dispatchFunctions.js';

export function useWorkspace(slide: Slide) {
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
            dispatch(dispatchResizeObject, { slideId: slide.id, objectId, newSizes: { width, height } });
        },
        [slide.id],
    );

    const handleTextChange = useCallback(
        (objectId: string, content: string) => {
            dispatch(dispatchUpdateTextObjectContent, { slideId: slide.id, objectId, content });
        },
        [slide.id],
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
