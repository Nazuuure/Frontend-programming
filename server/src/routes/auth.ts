import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import type { FastifyInstance } from 'fastify';
import type { RouteOptions } from '../app.js';
import { createSession, getUserId } from '../functions/session.js';
import { readCredentials } from '../functions/validation.js';

type UserRow = { id: string; email: string; password: string };

export async function authRoutes(app: FastifyInstance, { db, secret }: RouteOptions) {
    const insertUser = db.prepare(
        'INSERT INTO users (id, email, password) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING',
    );
    const findUser = db.prepare<[string], UserRow>('SELECT id, email, password FROM users WHERE email = ?');
    const findProfile = db.prepare('SELECT id, email FROM users WHERE id = ?');

    app.get('/me', async (request, reply) => {
        const id = getUserId(request.headers.authorization, secret);
        const user = id && findProfile.get(id);
        if (!user) return reply.code(401).send({ error: 'Требуется авторизация' });

        return reply.header('Cache-Control', 'no-store').send(user);
    });

    app.post('/register', async (request, reply) => {
        const credentials = readCredentials(request.body);
        if (!credentials || [...credentials.password].length < 6) {
            return reply.code(400).send({ error: 'Проверьте email и пароль (от 6 символов до 72 байт)' });
        }

        const { email, password } = credentials;
        const id = randomUUID();
        const hash = await bcrypt.hash(password, 10);
        const result = insertUser.run(id, email, hash);
        if (!result.changes) return reply.code(409).send({ error: 'Этот email уже зарегистрирован' });

        return reply.code(201).send(createSession({ id, email }, secret));
    });

    app.post('/login', async (request, reply) => {
        const credentials = readCredentials(request.body);
        if (!credentials) return reply.code(400).send({ error: 'Проверьте email и пароль' });

        const user = findUser.get(credentials.email);
        if (!user || !(await bcrypt.compare(credentials.password, user.password))) {
            return reply.code(401).send({ error: 'Неверный email или пароль' });
        }

        return createSession(user, secret);
    });
}
