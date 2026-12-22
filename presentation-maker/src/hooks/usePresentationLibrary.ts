import { useEffect, useRef, useState } from 'react';
import { presentationError } from '../functions/presentationError.js';
import { deletePresentation, getPresentation, getPresentations } from '../services/presentation.js';
import type { PresentationInfo } from '../types.js';
import type { usePresentations } from './usePresentations.js';

export function usePresentationLibrary(files: ReturnType<typeof usePresentations>) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [items, setItems] = useState<PresentationInfo[]>([]);
    const [pending, setPending] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        dialog.current?.showModal();
        getPresentations()
            .then(setItems)
            .catch((error) => setError(presentationError(error)))
            .finally(() => setPending(false));
    }, []);

    async function open(id: string) {
        if (!files.canLeave()) return;
        setPending(true);
        setError('');
        try {
            const presentation = await getPresentation(id);
            files.open(presentation, id);
        } catch (error) {
            setError(presentationError(error));
        } finally {
            setPending(false);
        }
    }

    async function remove(item: PresentationInfo) {
        if (!window.confirm(`Удалить презентацию «${item.name}» с сервера?`)) return;
        if (item.id === files.currentId && !files.canLeave()) return;
        setPending(true);
        setError('');
        try {
            await deletePresentation(item.id);
            if (item.id === files.currentId) files.create();
            else setItems(items.filter((entry) => entry.id !== item.id));
        } catch (error) {
            setError(presentationError(error));
        } finally {
            setPending(false);
        }
    }

    function create() {
        if (files.canLeave()) files.create();
    }

    return { dialog, items, pending, error, open, remove, create };
}
