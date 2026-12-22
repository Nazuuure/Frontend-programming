export function readCredentials(body: unknown) {
    if (!body || typeof body !== 'object' || !('email' in body) || !('password' in body)) {
        return null;
    }

    const { email, password } = body;
    if (typeof email !== 'string' || typeof password !== 'string') return null;

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return null;
    if (!password || Buffer.byteLength(password) > 72) return null;

    return { email: normalizedEmail, password };
}

export function isValidName(name: unknown): name is string {
    return typeof name === 'string' && name.trim().length > 0 && name.length <= 200;
}

export function isValidData(data: unknown): data is string {
    if (typeof data !== 'string') return false;

    try {
        const presentation = JSON.parse(data);
        return presentation !== null && typeof presentation === 'object' && !Array.isArray(presentation);
    } catch {
        return false;
    }
}
