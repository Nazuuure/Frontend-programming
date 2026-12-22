import { useCallback, useEffect, useState } from 'react';
import { createTestPresentation } from '../data.js';
import { createPresentation } from '../functions/presentation.js';
import { presentationError } from '../functions/presentationError.js';
import { createThumbnail } from '../functions/renderSlide.js';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';
import { getPresentation, getPresentations, savePresentation } from '../services/presentation.js';
import { uploadThumbnail } from '../services/storage.js';
import { setPresentation } from '../store/slices/presentationSlice.js';
import type { Presentation, Slide } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

type Snapshot = { id: string | null; presentation: Presentation };

export function usePresentations(userId: string | undefined, presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const [saved, setSaved] = useState<Snapshot | null>(null);
    const [saving, setSaving] = useState(false);
    const [libraryOpen, setLibraryOpen] = useState(false);
    const changed = saved && saved.presentation !== presentation;

    const open = useCallback(
        (next: Presentation, id: string | null) => {
            dispatch(setPresentation(next));
            setSaved({ id, presentation: next });
            setLibraryOpen(false);
        },
        [dispatch],
    );

    useEffect(() => {
        if (!userId) return;
        let cancelled = false;

        async function restore(id: string) {
            try {
                const [latest] = await getPresentations();
                if (latest) {
                    const document = await getPresentation(latest.id);
                    if (!cancelled) open(document, latest.id);
                    return;
                }
            } catch (error) {
                if (!cancelled)
                    alert('Не удалось открыть последнюю презентацию. ' + presentationError(error));
            }

            if (!cancelled) open(loadPresentationFromLocalStorage(id) ?? createTestPresentation(), null);
        }

        restore(userId);
        return () => {
            cancelled = true;
        };
    }, [open, userId]);

    async function saveThumbnail(id: string, slide: Slide) {
        try {
            const thumbnail = await createThumbnail(slide);
            await uploadThumbnail(id, thumbnail);
        } catch {
            alert('Презентация сохранена, но миниатюру создать не удалось.');
        }
    }

    async function save() {
        if (!presentation || !saved || saving) return;
        setSaving(true);
        try {
            const id = await savePresentation(presentation, saved.id);
            setSaved({ id, presentation });
            const firstSlide = presentation.slides[0];
            if (firstSlide) await saveThumbnail(id, firstSlide);
        } catch (error) {
            alert('Не удалось сохранить презентацию. ' + presentationError(error));
        } finally {
            setSaving(false);
        }
    }

    function canLeave() {
        return (
            !changed ||
            window.confirm('В презентации есть несохранённые изменения. Продолжить без сохранения?')
        );
    }

    function create() {
        open(createPresentation('Без названия', crypto.randomUUID()), null);
    }

    let status = saved?.id ? 'Сохранено' : 'Черновик';
    if (changed) status = 'Есть изменения';
    if (saving) status = 'Сохранение…';

    return {
        currentId: saved?.id,
        saving,
        save,
        status,
        libraryOpen,
        showLibrary: () => setLibraryOpen(true),
        closeLibrary: () => setLibraryOpen(false),
        open,
        create,
        canLeave,
    };
}
