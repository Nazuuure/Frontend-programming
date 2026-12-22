import { Link, Navigate } from 'react-router-dom';
import { useAuthForm } from '../../hooks/useAuthForm.js';
import type { AuthMode } from '../../services/auth.js';
import Button from '../Button/Button.js';
import TextInput from '../TextInput/TextInput.js';
import styles from './AuthPage.module.css';

export default function AuthPage({ mode }: { mode: AuthMode }) {
    const isLogin = mode === 'login';
    const form = useAuthForm(mode);
    const { email: emailError, password: passwordError, passwordConfirm: confirmError } = form.errors;

    if (form.authenticated) return <Navigate to="/" replace />;

    return (
        <main className={styles.page}>
            <div className={styles.content}>
                <div className={styles.brand}>
                    <img src="/favicon.svg" width="36" height="36" alt="" />
                    Presentation Maker
                </div>
                <form
                    className={styles.form}
                    onSubmit={form.handleSubmit}
                    onChange={form.clearError}
                    noValidate
                >
                    <h1>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h1>
                    <div className={styles.field}>
                        <label htmlFor="email">Электронная почта</label>
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            autoComplete="email"
                            placeholder="name@example.com"
                            value={form.email}
                            onChange={form.setEmail}
                            errorId={emailError ? 'email-error' : undefined}
                            required
                        />
                        {emailError && (
                            <span id="email-error" role="alert">
                                {emailError}
                            </span>
                        )}
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="password">Пароль</label>
                        <div className={styles.password}>
                            <TextInput
                                id="password"
                                type={form.showPassword ? 'text' : 'password'}
                                name="password"
                                autoComplete={isLogin ? 'current-password' : 'new-password'}
                                placeholder={isLogin ? 'Введите пароль' : 'Не менее 6 символов'}
                                value={form.password}
                                onChange={form.setPassword}
                                errorId={passwordError ? 'password-error' : undefined}
                                required
                            />
                            <Button
                                className={styles.toggle}
                                aria-label={form.showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                                onClick={form.togglePassword}
                            >
                                <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
                                    <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
                                    <circle cx="12" cy="12" r="3" />
                                    {form.showPassword && <path d="M3 3L21 21" />}
                                </svg>
                            </Button>
                        </div>
                        {passwordError && (
                            <span id="password-error" role="alert">
                                {passwordError}
                            </span>
                        )}
                    </div>
                    {!isLogin && (
                        <div className={styles.field}>
                            <label htmlFor="passwordConfirm">Подтвердите пароль</label>
                            <TextInput
                                id="passwordConfirm"
                                name="passwordConfirm"
                                type={form.showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Повторите пароль"
                                value={form.passwordConfirm}
                                onChange={form.setPasswordConfirm}
                                errorId={confirmError ? 'confirm-error' : undefined}
                                required
                            />
                            {confirmError && (
                                <span id="confirm-error" role="alert">
                                    {confirmError}
                                </span>
                            )}
                        </div>
                    )}
                    {form.error && <div role="alert">{form.error}</div>}
                    <Button className={styles.submit} type="submit" disabled={form.pending}>
                        {form.pending ? 'Подождите…' : isLogin ? 'Войти' : 'Зарегистрироваться'}
                    </Button>
                    <p>
                        {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
                        <Link to={isLogin ? '/register' : '/login'}>
                            {isLogin ? 'Зарегистрироваться' : 'Войти'}
                        </Link>
                    </p>
                </form>
            </div>
            <div className={styles.illustration} />
        </main>
    );
}
