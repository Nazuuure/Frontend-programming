import { useState, type FormEvent } from 'react';
import { validateCredentials } from '../functions/validateCredentials.js';
import { authenticate, type AuthMode } from '../services/auth.js';

export function useAuthForm(mode: AuthMode) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const errors = validateCredentials(email, password);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;

        setSubmitted(true);
        if (errors.email || errors.password) {
            const field = event.currentTarget.elements.namedItem(errors.email ? 'email' : 'password');
            if (field instanceof HTMLInputElement) field.focus();
            return;
        }

        setPending(true);
        try {
            const message = await authenticate(mode, email, password);
            if (message) setError(message);
            else window.location.replace('/editor');
        } catch {
            setError('Не удалось подключиться к серверу. Попробуйте ещё раз');
        } finally {
            setPending(false);
        }
    }

    return {
        email,
        setEmail,
        password,
        setPassword,
        showPassword,
        togglePassword: () => setShowPassword(!showPassword),
        pending,
        errors: submitted ? errors : {},
        error,
        clearError: () => setError(''),
        handleSubmit,
    };
}
