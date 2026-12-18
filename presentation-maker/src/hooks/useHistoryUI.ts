import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index.js';
import { redoPresentation, undoPresentation } from '../store/slices/presentationSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useHistoryUI(isPreviewMode: boolean) {
    const dispatch = useAppDispatch();
    const canUndo = useSelector((state: RootState) => state.presentation.canUndo);
    const canRedo = useSelector((state: RootState) => state.presentation.canRedo);
    const onUndo = useCallback(() => dispatch(undoPresentation()), [dispatch]);
    const onRedo = useCallback(() => dispatch(redoPresentation()), [dispatch]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (isPreviewMode || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey))
                return;
            const target = event.target;
            if (
                target instanceof HTMLElement &&
                (target.isContentEditable ||
                    target.matches('textarea, input[type="number"], input[type="text"], input:not([type])'))
            )
                return;

            const z = event.code === 'KeyZ' || event.key.toLowerCase() === 'z';
            const y = event.code === 'KeyY' || event.key.toLowerCase() === 'y';
            if (!z && !y) return;
            event.preventDefault();
            if (y || event.shiftKey) onRedo();
            else onUndo();
        }

        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [isPreviewMode, onUndo, onRedo]);

    return { canUndo, canRedo, onUndo, onRedo };
}
