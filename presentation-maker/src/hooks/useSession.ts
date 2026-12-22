import { useEffect, useState } from 'react';
import { getCurrentUser, getToken, logout, type User } from '../services/auth.js';

export function useSession(token: string) {
    const [user, setUser] = useState<User | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function restoreSession() {
            try {
                const profile = await getCurrentUser(token);
                if (token !== getToken()) return;
                if (!profile) return logout();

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
    }, [token]);

    return { user, error, logout };
}
