import { join } from 'node:path';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';
import { openDatabase } from './db.js';
import { authRoutes } from './routes/auth.js';
import { presentationRoutes } from './routes/presentations.js';

export type RouteOptions = {
    db: ReturnType<typeof openDatabase>;
    secret: string;
};

export function createApp(filename: string, secret: string, logger = false) {
    const app = Fastify({ logger });
    const db = openDatabase(filename);
    app.addHook('onClose', async () => db.close());

    app.register(cors, {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    });
    app.register(helmet);
    app.register(multipart);
    app.register(fastifyStatic, {
        root: join(import.meta.dirname, '..', 'uploads'),
        prefix: '/uploads/',
    });

    app.register(authRoutes, { prefix: '/api/auth', db, secret });
    app.register(presentationRoutes, { prefix: '/api/presentations', db, secret });

    return app;
}
