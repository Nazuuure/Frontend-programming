import { useEffect, useState } from 'react';
import { createTestPresentation } from '../data.js';
import { loadPresentationFromLocalStorage } from '../functions/storage.js';
import { getCurrentUser, getToken, logout, type User } from '../services/auth.js';
import { setPresentation } from '../store/slices/presentationSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useSession(token: string) {
    const dispatch = useAppDispatch();
    const [user, setUser] = useState<User | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function restoreSession() {
            try {
                const profile = await getCurrentUser(token);
                if (token !== getToken()) return;
                if (!profile) return logout();

                const presentation = loadPresentationFromLocalStorage(profile.id) ?? createTestPresentation();
                dispatch(setPresentation(presentation));
                setUser(profile);
            } catch {
                setError(true);
            }
        }

        function checkSession() {
            if (getToken() !== token) window.location.reload();
        }

        restoreSession();
        window.addEventListener('storage', checkSession);
        window.addEventListener('pageshow', checkSession);
        return () => {
            window.removeEventListener('storage', checkSession);
            window.removeEventListener('pageshow', checkSession);
        };
    }, [dispatch, token]);

    return { user, error, logout };
}
