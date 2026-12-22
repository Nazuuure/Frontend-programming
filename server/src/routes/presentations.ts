import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { RouteOptions } from '../app.js';
import { isValidData, isValidName } from '../functions/validation.js';
import { requireAuth } from '../middleware/auth.js';

type PresentationParams = { id: string };
type PresentationFields = { name?: unknown; data?: unknown };

const notFound = { error: 'Презентация не найдена' };
const invalidFields = { error: 'Проверьте название и JSON презентации' };

export async function presentationRoutes(app: FastifyInstance, { db, secret }: RouteOptions) {
    requireAuth(app, secret);

    const list = db.prepare(`
        SELECT id, name, thumbnail, created_at, updated_at FROM presentations
        WHERE user_id = ? ORDER BY updated_at DESC, rowid DESC
    `);
    const find = db.prepare('SELECT * FROM presentations WHERE id = ? AND user_id = ?');
    const insert = db.prepare(`
        INSERT INTO presentations (id, user_id, name, data, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?) RETURNING *
    `);
    const update = db.prepare(`
        UPDATE presentations
        SET name = COALESCE(?, name), data = COALESCE(?, data), updated_at = ?
        WHERE id = ? AND user_id = ? RETURNING *
    `);
    const remove = db.prepare('DELETE FROM presentations WHERE id = ? AND user_id = ?');

    app.get('/', async (request) => list.all(request.userId));

    app.get<{ Params: PresentationParams }>('/:id', async (request, reply) => {
        const presentation = find.get(request.params.id, request.userId);
        if (!presentation) return reply.code(404).send(notFound);

        return presentation;
    });

    app.post<{ Body: PresentationFields }>('/', async (request, reply) => {
        const { name, data } = request.body ?? {};
        if (!isValidName(name) || !isValidData(data)) return reply.code(400).send(invalidFields);

        const now = new Date().toISOString();
        const presentation = insert.get(randomUUID(), request.userId, name.trim(), data, now, now);
        return reply.code(201).send(presentation);
    });

    app.put<{ Params: PresentationParams; Body: PresentationFields }>('/:id', async (request, reply) => {
        const { name, data } = request.body ?? {};
        if (name === undefined && data === undefined) {
            return reply.code(400).send({ error: 'Укажите название или данные презентации' });
        }
        if (name !== undefined && !isValidName(name)) return reply.code(400).send(invalidFields);
        if (data !== undefined && !isValidData(data)) return reply.code(400).send(invalidFields);

        const now = new Date().toISOString();
        const presentation = update.get(
            name?.trim() ?? null,
            data ?? null,
            now,
            request.params.id,
            request.userId,
        );
        if (!presentation) return reply.code(404).send(notFound);

        return presentation;
    });

    app.delete<{ Params: PresentationParams }>('/:id', async (request, reply) => {
        const result = remove.run(request.params.id, request.userId);
        if (!result.changes) return reply.code(404).send(notFound);

        return reply.code(204).send();
    });
}
