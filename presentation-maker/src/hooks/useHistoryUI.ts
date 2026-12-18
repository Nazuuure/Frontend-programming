import { useCallback, useEffect, useState } from 'react';
import { addEditorChangeHandler, getHistoryState, getPreviewMode, getState, redo, undo } from '../editor.js';

export function useHistoryUI(selectSlide: (id: string | undefined) => void) {
    const [history, setHistory] = useState(getHistoryState);

    useEffect(() => addEditorChangeHandler(() => setHistory(getHistoryState())), []);

    const restore = useCallback(
        (action: () => void) => {
            const before = getState();
            action();
            const after = getState();
            if (!before || !after || before === after) return;
            

            const changed = after.slides.find((slide) => !before.slides.includes(slide));
            if (changed) selectSlide(changed.id);
        },
        [selectSlide],
    );

    const onUndo = useCallback(() => restore(undo), [restore]);
    const onRedo = useCallback(() => restore(redo), [restore]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (getPreviewMode() || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey))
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
    }, [onUndo, onRedo]);

    return { ...history, onUndo, onRedo };
}
