import { useLocation, useNavigate } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { validateCredentials } from '../functions/validateCredentials.js';
import { authenticate, getToken, type AuthMode } from '../services/auth.js';

export function useAuthForm(mode: AuthMode) {
    const navigate = useNavigate();
    const location = useLocation();
    const [authenticated] = useState(() => Boolean(getToken()));
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const errors = validateCredentials(email, password, mode === 'register' ? passwordConfirm : undefined);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;

        setSubmitted(true);
        const firstError = Object.keys(errors)[0];
        if (firstError) {
            const field = event.currentTarget.elements.namedItem(firstError);
            if (field instanceof HTMLInputElement) field.focus();
            return;
        }

        setPending(true);
        try {
            const message = await authenticate(mode, email, password);
            if (message) setError(message);
            else navigate(location.state?.from ?? '/', { replace: true });
        } catch {
            setError('Не удалось подключиться к серверу. Попробуйте ещё раз');
        } finally {
            setPending(false);
        }
    }

    return {
        authenticated,
        email,
        setEmail,
        password,
        setPassword,
        passwordConfirm,
        setPasswordConfirm,
        showPassword,
        togglePassword: () => setShowPassword(!showPassword),
        pending,
        errors: submitted ? errors : {},
        error,
        clearError: () => setError(''),
        handleSubmit,
    };
}
