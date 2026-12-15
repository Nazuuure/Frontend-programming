import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getCanUndo, getCanRedo, getIsPreviewMode } from '../store/slices/selectors.js';
import { useAppDispatch } from '../store/hooks.js';
import { redo, undo } from '../store/slices/historySlice.js';

export function useHistoryUI() {
  const dispatch = useAppDispatch();
  const canUndo = useSelector(getCanUndo);
  const canRedo = useSelector(getCanRedo);
  const previewMode = useSelector(getIsPreviewMode);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (previewMode || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable ||
        target.matches('textarea, input[type="number"], input[type="text"], input:not([type])'))) return;

      const z = event.code === 'KeyZ' || event.key.toLowerCase() === 'z';
      const y = event.code === 'KeyY' || event.key.toLowerCase() === 'y';
      if (!z && !y) return;
      event.preventDefault();
      dispatch(y || event.shiftKey ? redo() : undo());
    }

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [dispatch, previewMode]);

  return { canUndo, canRedo, onUndo: () => dispatch(undo()), onRedo: () => dispatch(redo()) };
}
