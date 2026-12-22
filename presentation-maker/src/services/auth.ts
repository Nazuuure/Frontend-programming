export type AuthMode = 'login' | 'register';
export type User = { id: string; email: string };

export async function authenticate(mode: AuthMode, email: string, password: string) {
    const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
    });

    if (response.status === 401) return 'Неверная почта или пароль';
    if (response.status === 409) return 'Эта почта уже зарегистрирована';
    if (response.status === 400) return 'Проверьте почту и пароль';
    if (!response.ok) return 'Сервер недоступен. Попробуйте ещё раз';

    const { token } = await response.json();
    if (typeof token !== 'string' || !token) return 'Сервер не вернул токен';

    try {
        localStorage.setItem('token', token);
    } catch {
        return 'Не удалось сохранить вход. Проверьте доступ к хранилищу браузера';
    }
}

export async function getCurrentUser(token: string): Promise<User | null> {
    const response = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error('Не удалось проверить сессию');

    const user = await response.json();
    if (!user?.id || typeof user.id !== 'string' || typeof user.email !== 'string') {
        throw new Error('Не удалось получить профиль');
    }
    return user;
}

export function getToken() {
    try {
        return localStorage.getItem('token');
    } catch {
        return null;
    }
}

export function logout() {
    localStorage.removeItem('token');
    window.location.replace('/login');
}
