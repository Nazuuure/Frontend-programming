import { useAppDispatch } from './useAppDispatch.js';
import { showToast } from '../store/slices/toastSlice.js';
import { useEffect, useState } from 'react';
import { presentationError } from '../functions/presentationError.js';
import { deletePresentation, getPresentations } from '../services/presentation.js';
import type { PresentationInfo } from '../types.js';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';

export function usePresentationLibrary(userId: string) {
    const dispatch = useAppDispatch();
    const [local] = useState(() => loadPresentationFromLocalStorage(userId));
    const [items, setItems] = useState<PresentationInfo[]>([]);
    const [pending, setPending] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getPresentations()
            .then(setItems)
            .catch((error) => setError(presentationError(error)))
            .finally(() => setPending(false));
    }, []);

    async function remove(item: PresentationInfo) {
        if (!window.confirm(`Удалить презентацию «${item.name}» с сервера?`)) return;
        setPending(true);
        setError('');
        try {
            await deletePresentation(item.id);
            dispatch(showToast({ type: 'success', message: 'Презентация удалена' }));
            setItems(items.filter((entry) => entry.id !== item.id));
        } catch (error) {
            setError(presentationError(error));
        } finally {
            setPending(false);
        }
    }

    return { items, pending, error, remove, local };
}
