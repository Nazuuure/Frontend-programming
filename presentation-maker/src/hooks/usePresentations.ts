import { useCallback, useEffect, useState } from 'react';
import { useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom';
import { createPresentation } from '../functions/presentation.js';
import { presentationError } from '../functions/presentationError.js';
import { useSelector } from 'react-redux';
import { selectActiveSlide, selectServer } from '../store/selectors.js';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';
import {
    createPresentationAsync,
    fetchPresentation,
    savePresentationAsync,
} from '../store/slices/serverSlice.js';
import { setPresentation } from '../store/slices/presentationSlice.js';
import type { Presentation } from '../types.js';
import { showToast } from '../store/slices/toastSlice.js';
import { useAutoSave } from './useAutoSave.js';
import { useAppDispatch } from './useAppDispatch.js';

type Snapshot = { id: string | null; presentation: Presentation | null; key: string };

export function usePresentations(userId: string, presentation: Presentation | null) {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [saved, setSaved] = useState<Snapshot | null>(null);
    const [failed, setFailed] = useState<Presentation | null>(null);
    const activeSlide = useSelector(selectActiveSlide);
    const saving = useSelector(selectServer).status === 'saving';
    const [error, setError] = useState('');
    const imported: Presentation | undefined = location.state?.imported;
    const ready = saved !== null && (id ? saved.id === id : saved.key === location.key);
    const changed = ready && saved.presentation !== presentation;
    const canLeave = useCallback(() => {
        return (
            !changed ||
            window.confirm('В презентации есть несохранённые изменения. Продолжить без сохранения?')
        );
    }, [changed]);

    const blocker = useBlocker(({ historyAction }) => historyAction !== 'REPLACE' && (changed || saving));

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
                    setSaved({ id: null, presentation: null, key: location.key });
                    dispatch(
                        showToast({ type: 'success', message: 'Открыта копия «' + imported.name + '»' }),
                    );
                    return;
                }
                const local = location.search === '?local' && loadPresentationFromLocalStorage(userId);
                const next = id
                    ? await dispatch(fetchPresentation(id)).unwrap()
                    : local || createPresentation('Без названия', crypto.randomUUID());
                if (cancelled) return;
                dispatch(setPresentation(next));
                setSaved({ id: id ?? null, presentation: next, key: location.key });
            } catch (error) {
                if (!cancelled) setError(presentationError(error));
            }
        }

        open();
        return () => {
            cancelled = true;
        };
    }, [dispatch, id, imported, location.key, location.search, ready, saving, userId]);

    async function save() {
        if (!presentation || !saved || saving) return;
        setFailed(null);
        try {
            const input = { presentation, activeSlideId: activeSlide?.id };
            const request = saved.id
                ? dispatch(savePresentationAsync({ ...input, id: saved.id }))
                : dispatch(createPresentationAsync(input));
            const { id, thumbnailFailed } = await request.unwrap();
            setSaved({ id, presentation, key: location.key });
            if (!saved.id) navigate(`/editor/${id}`, { replace: true });
            dispatch(
                showToast(
                    thumbnailFailed
                        ? { type: 'error', message: 'Слайды сохранены, но миниатюру создать не удалось.' }
                        : { type: 'success', message: 'Презентация сохранена' },
                ),
            );
        } catch (error) {
            setFailed(presentation);
            dispatch(
                showToast({ type: 'error', message: 'Не удалось сохранить. ' + presentationError(error) }),
            );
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
