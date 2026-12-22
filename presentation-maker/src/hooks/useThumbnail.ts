import { useEffect, useState } from 'react';
import { getPresentation } from '../services/presentation.js';
import { getThumbnail } from '../services/storage.js';
import type { PresentationInfo, Slide } from '../types.js';

export function useThumbnail({ id, thumbnail, slide_count }: PresentationInfo) {
    const [src, setSrc] = useState('');
    const [slide, setSlide] = useState<Slide>();

    useEffect(() => {
        if (!slide_count) return;
        let cancelled = false;
        let url = '';

        async function load() {
            const blob = thumbnail ? await getThumbnail(id).catch(() => null) : null;
            if (cancelled) return;
            if (blob) {
                url = URL.createObjectURL(blob);
                setSrc(url);
                return;
            }

            const presentation = await getPresentation(id);
            if (!cancelled) setSlide(presentation.slides[0]);
        }

        load().catch(() => setSrc(''));
        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [id, thumbnail, slide_count]);

    return { src, slide };
}
