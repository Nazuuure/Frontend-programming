import { useEffect, useState } from 'react';
import { getThumbnail } from '../services/storage.js';

export function useThumbnail(id: string | null) {
    const [src, setSrc] = useState('');

    useEffect(() => {
        if (!id) return;
        let url = '';
        let cancelled = false;
        getThumbnail(id)
            .then((blob) => {
                if (cancelled) return;
                url = URL.createObjectURL(blob);
                setSrc(url);
            })
            .catch(() => setSrc(''));

        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [id]);

    return src;
}
