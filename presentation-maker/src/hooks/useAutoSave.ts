import { useEffect, useEffectEvent } from 'react';
import type { Presentation } from '../types.js';

export function useAutoSave(changes: Presentation | null, save: () => Promise<void>) {
    const saveLatest = useEffectEvent(save);

    useEffect(() => {
        if (!changes) return;
        const timer = window.setTimeout(() => saveLatest(), 2000);
        return () => window.clearTimeout(timer);
    }, [changes]);
}
