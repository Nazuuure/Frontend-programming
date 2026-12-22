export function validateCredentials(email: string, password: string) {
    const errors: { email?: string; password?: string } = {};
    const address = email.trim();

    if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        errors.email = 'Введите почту в формате name@example.com';
    }

    if ([...password].length < 6) {
        errors.password = 'Введите не менее 6 символов';
    } else if (new TextEncoder().encode(password).length > 72) {
        errors.password = 'Пароль слишком длинный. Максимум 72 байта';
    }

    return errors;
}
