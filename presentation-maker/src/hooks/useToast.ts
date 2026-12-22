import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index.js';
import { hideToast } from '../store/slices/toastSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useToast() {
    const dispatch = useAppDispatch();
    const toast = useSelector((state: RootState) => state.toast);

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => dispatch(hideToast()), 4000);
        return () => window.clearTimeout(timer);
    }, [dispatch, toast]);

    return { toast, dismiss: () => dispatch(hideToast()) };
}
