import type { FastifyInstance } from 'fastify';
import { getUserId } from '../functions/session.js';

declare module 'fastify' {
    interface FastifyRequest {
        userId: string;
    }
}

export function requireAuth(app: FastifyInstance, secret: string) {
    app.decorateRequest('userId', '');
    app.addHook('onRequest', async (request, reply) => {
        const userId = getUserId(request.headers.authorization, secret);
        if (!userId) return reply.code(401).send({ error: 'Требуется авторизация' });

        request.userId = userId;
    });
}
