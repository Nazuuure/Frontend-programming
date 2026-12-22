import jwt from 'jsonwebtoken';

type User = { id: string; email: string };

export function createSession({ id, email }: User, secret: string) {
    const user = { id, email };
    const token = jwt.sign(user, secret, { expiresIn: '7d' });
    return { token, user };
}

export function getUserId(authorization: string | undefined, secret: string) {
    const token = authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return null;

    try {
        const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
        if (typeof payload === 'string' || typeof payload.id !== 'string') return null;
        return payload.id;
    } catch {
        return null;
    }
}
