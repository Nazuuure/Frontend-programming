import { useCallback, useEffect, useState } from 'react';
import { useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom';
import { createPresentation } from '../functions/presentation.js';
import { presentationError } from '../functions/presentationError.js';
import { createThumbnail } from '../functions/renderSlide.js';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';
import { getPresentation, savePresentation } from '../services/presentation.js';
import { uploadThumbnail } from '../services/storage.js';
import { setPresentation } from '../store/slices/presentationSlice.js';
import type { Presentation, Slide } from '../types.js';
import { showToast } from '../store/slices/toastSlice.js';
import { useAutoSave } from './useAutoSave.js';
import { useAppDispatch } from './useAppDispatch.js';

type Snapshot = { id: string | null; presentation: Presentation | null; importKey?: string };

export function usePresentations(userId: string, presentation: Presentation | null) {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [saved, setSaved] = useState<Snapshot | null>(null);
    const [failed, setFailed] = useState<Presentation | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const imported: Presentation | undefined = location.state?.imported;
    const ready = saved?.id === (id ?? null) && (!imported || saved.importKey === location.key);
    const changed = ready && saved.presentation !== presentation;
    const canLeave = useCallback(() => {
        return (
            !changed ||
            window.confirm('В презентации есть несохранённые изменения. Продолжить без сохранения?')
        );
    }, [changed]);

    const blocker = useBlocker(
        ({ nextLocation }) =>
            (changed || saving) && !(saving && !id && nextLocation.pathname.startsWith('/editor/')),
    );

    useEffect(() => {
        if (blocker.state !== 'blocked') return;
        if (!saving && canLeave()) {
            blocker.proceed();
        } else {
            blocker.reset();
        }
    }, [blocker, saving, canLeave]);

    useEffect(() => {
        if (ready || saving) return;
        let cancelled = false;
        async function open() {
            try {
                if (imported) {
                    dispatch(setPresentation(imported));
                    setSaved({ id: null, presentation: null, importKey: location.key });
                    dispatch(
                        showToast({ type: 'success', message: 'Открыта копия «' + imported.name + '»' }),
                    );
                    return;
                }
                const local = location.search === '?local' && loadPresentationFromLocalStorage(userId);
                const next = id
                    ? await getPresentation(id)
                    : local || createPresentation('Без названия', crypto.randomUUID());
                if (cancelled) return;
                dispatch(setPresentation(next));
                setSaved({ id: id ?? null, presentation: next });
            } catch (error) {
                if (!cancelled) setError(presentationError(error));
            }
        }

        open();
        return () => {
            cancelled = true;
        };
    }, [dispatch, id, imported, location.key, location.search, ready, saving, userId]);

    async function saveThumbnail(id: string, slide: Slide) {
        try {
            const thumbnail = await createThumbnail(slide);
            await uploadThumbnail(id, thumbnail);
        } catch {
            dispatch(
                showToast({ type: 'error', message: 'Слайды сохранены, но миниатюру создать не удалось.' }),
            );
        }
    }

    async function save() {
        if (!presentation || !saved || saving) return;
        setFailed(null);
        setSaving(true);
        try {
            const id = await savePresentation(presentation, saved.id);
            if (!saved.id) navigate(`/editor/${id}`, { replace: true });
            setSaved({ id, presentation });
            dispatch(showToast({ type: 'success', message: 'Презентация сохранена' }));
            const firstSlide = presentation.slides[0];
            if (firstSlide) await saveThumbnail(id, firstSlide);
        } catch (error) {
            setFailed(presentation);
            dispatch(
                showToast({ type: 'error', message: 'Не удалось сохранить. ' + presentationError(error) }),
            );
        } finally {
            setSaving(false);
        }
    }

    const saveFailed = failed !== null && failed === presentation;
    useAutoSave(changed && !saving && !saveFailed ? presentation : null, save);

    let status = saved?.id ? 'Сохранено' : 'Черновик';
    if (changed) status = 'Есть изменения';
    if (saveFailed) status = 'Ошибка сохранения';
    if (saving) status = 'Сохранение…';

    return {
        ready,
        error,
        saving,
        saveFailed,
        save,
        status,
        showLibrary: () => navigate('/'),
        canLeave,
    };
}
