import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';
import { clearHistory } from '../store/slices/historySlice.js';
import { selectServer } from '../store/selectors.js';
import { fetchPresentations, removePresentationAsync } from '../store/slices/serverSlice.js';
import { showToast } from '../store/slices/toastSlice.js';
import type { PresentationInfo } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

export function usePresentationLibrary(userId: string) {
    const dispatch = useAppDispatch();
    const [local] = useState(() => loadPresentationFromLocalStorage(userId));
    const { items, status, error } = useSelector(selectServer);

    useEffect(() => {
        dispatch(fetchPresentations());
    }, [dispatch]);

    async function remove(item: PresentationInfo) {
        if (!window.confirm(`Удалить презентацию «${item.name}» с сервера?`)) return;
        const result = await dispatch(removePresentationAsync(item.id));
        if (removePresentationAsync.fulfilled.match(result)) {
            dispatch(clearHistory());
            dispatch(showToast({ type: 'success', message: 'Презентация удалена' }));
        }
    }

    return { items, pending: status === 'loading', error, remove, local };
}
