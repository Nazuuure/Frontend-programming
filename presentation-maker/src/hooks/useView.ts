import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { presentationError } from '../functions/presentationError.js';
import { fetchPresentation } from '../store/slices/serverSlice.js';
import { useAppDispatch } from './useAppDispatch.js';
import type { Presentation } from '../types.js';

export function useView() {
    const dispatch = useAppDispatch();
    const { id } = useParams();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        dispatch(fetchPresentation(id))
            .unwrap()
            .then((data) => {
                if (!cancelled) setPresentation(data);
            })
            .catch((error) => {
                if (!cancelled) setError(presentationError(error));
            });
        return () => {
            cancelled = true;
        };
    }, [dispatch, id]);

    return { presentation, error };
}
