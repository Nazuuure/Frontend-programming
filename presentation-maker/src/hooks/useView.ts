import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { presentationError } from '../functions/presentationError.js';
import { getPresentation } from '../services/presentation.js';
import type { Presentation } from '../types.js';

export function useView() {
    const { id } = useParams();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        getPresentation(id)
            .then((data) => {
                if (!cancelled) setPresentation(data);
            })
            .catch((error) => {
                if (!cancelled) setError(presentationError(error));
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    return { presentation, error };
}
