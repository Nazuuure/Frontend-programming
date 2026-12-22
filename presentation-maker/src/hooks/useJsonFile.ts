import { useRef, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { validatePresentation } from '../functions/validatePresentation.js';
import { showToast } from '../store/slices/toastSlice.js';
import type { Presentation } from '../types.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useJsonFile() {
    const input = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    function check(data: unknown) {
        const result = validatePresentation(data);
        if (result.ok) return result.data;
        const details = result.errors.slice(0, 3).join('\n');
        dispatch(showToast({ type: 'error', message: 'Некорректная структура презентации\n' + details }));
    }

    async function importFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;
        try {
            const data = check(JSON.parse(await file.text()));
            if (data && input.current) navigate('/editor', { state: { imported: data } });
        } catch (error) {
            const message =
                error instanceof SyntaxError
                    ? 'Файл содержит некорректный JSON'
                    : 'Не удалось прочитать файл';
            dispatch(showToast({ type: 'error', message }));
        }
    }

    function exportFile(presentation: Presentation) {
        const data = check(presentation);
        if (!data) return;
        const blob = new Blob([JSON.stringify(data, null, 4)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        try {
            const link = document.createElement('a');
            link.href = url;
            link.download = data.name + '.json';
            link.click();
            dispatch(showToast({ type: 'success', message: 'Презентация выгружена в JSON' }));
        } catch {
            dispatch(showToast({ type: 'error', message: 'Не удалось скачать JSON' }));
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    return { input, importFile, exportFile };
}
