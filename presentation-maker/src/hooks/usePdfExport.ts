import { useCallback, useEffect, useState } from 'react';
import type { Presentation } from '../types.js';

export function usePdfExport() {
    const [pending, setPending] = useState<Presentation | null>(null);

    const exportToPdf = useCallback((presentation: Presentation) => {
        if (presentation.slides.length) setPending(presentation);
    }, []);

    useEffect(() => {
        if (!pending) return;
        const controller = new AbortController();
        const { signal } = controller;

        import('../functions/exportPdf.js')
            .then(({ exportPdf }) => exportPdf(pending, signal))
            .catch((error) => {
                if (signal.aborted) return;
                console.error(error);
                alert('Не удалось создать PDF. Проверьте изображения на слайдах и повторите попытку.');
            })
            .finally(() => {
                if (!signal.aborted) setPending(null);
            });

        return () => controller.abort();
    }, [pending]);

    return { exportToPdf, isExporting: pending !== null };
}
