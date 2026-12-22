import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { imageExtension } from '../functions/imageExtension.js';
import type { FastifyInstance } from 'fastify';
import type { RouteOptions } from '../app.js';
import { isValidData, isValidName } from '../functions/validation.js';
import { requireAuth } from '../middleware/auth.js';

type PresentationParams = { id: string };
type PresentationFields = { name?: unknown; data?: unknown };

const notFound = { error: 'Презентация не найдена' };
const invalidFields = { error: 'Проверьте название и JSON презентации' };
const bodyLimit = 10 * 1024 * 1024;

export async function presentationRoutes(app: FastifyInstance, { db, secret }: RouteOptions) {
    requireAuth(app, secret);

    const summary = `id, name, created_at, updated_at,
        COALESCE(json_array_length(data, '$.slides'), 0) AS slide_count,
        CASE WHEN thumbnail IS NOT NULL THEN '/api/presentations/' || id || '/thumbnail' END AS thumbnail`;
    const list = db.prepare(`
        SELECT ${summary} FROM presentations
        WHERE user_id = ? ORDER BY updated_at DESC, rowid DESC
    `);
    const find = db.prepare(
        `SELECT ${summary}, data, user_id FROM presentations WHERE id = ? AND user_id = ?`,
    );
    const insert = db.prepare(`
        INSERT INTO presentations (id, user_id, name, data, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?) RETURNING ${summary}, data, user_id
    `);
    const update = db.prepare(`
        UPDATE presentations
        SET name = COALESCE(@name, name), data = COALESCE(@data, data), updated_at = @updatedAt,
            thumbnail = CASE WHEN @data IS NULL THEN thumbnail END
        WHERE id = @id AND user_id = @userId RETURNING ${summary}, data, user_id
    `);
    const remove = db.prepare('DELETE FROM presentations WHERE id = ? AND user_id = ?');
    const saveThumbnail = db.prepare('UPDATE presentations SET thumbnail = ? WHERE id = ? AND user_id = ?');
    const findThumbnail = db.prepare<[string, string], { thumbnail: Buffer | null }>(
        'SELECT thumbnail FROM presentations WHERE id = ? AND user_id = ?',
    );

    app.post('/upload', async (request, reply) => {
        const file = await request.file({ limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
        if (!file || file.fieldname !== 'file')
            return reply.code(400).send({ error: 'Выберите изображение' });

        const bytes = await file.toBuffer();
        const extension = imageExtension(bytes, file.mimetype);
        if (!extension) return reply.code(400).send({ error: 'Допустимы PNG, JPEG, GIF и WebP' });

        const filename = `${randomUUID()}.${extension}`;
        const path = join(import.meta.dirname, '..', '..', 'uploads', 'presentations', filename);
        await writeFile(path, bytes, { flag: 'wx' });
        return { url: `/uploads/presentations/${filename}` };
    });

    app.get('/', async (request) => list.all(request.userId));

    app.get<{ Params: PresentationParams }>('/:id', async (request, reply) => {
        const presentation = find.get(request.params.id, request.userId);
        if (!presentation) return reply.code(404).send(notFound);

        return presentation;
    });

    app.post<{ Body: PresentationFields }>('/', { bodyLimit }, async (request, reply) => {
        const { name, data } = request.body ?? {};
        if (!isValidName(name) || !isValidData(data)) return reply.code(400).send(invalidFields);

        const now = new Date().toISOString();
        const presentation = insert.get(randomUUID(), request.userId, name.trim(), data, now, now);
        return reply.code(201).send(presentation);
    });

    app.put<{ Params: PresentationParams; Body: PresentationFields }>(
        '/:id',
        { bodyLimit },
        async (request, reply) => {
            const { name, data } = request.body ?? {};
            if (name === undefined && data === undefined) {
                return reply.code(400).send({ error: 'Укажите название или данные презентации' });
            }
            if (name !== undefined && !isValidName(name)) return reply.code(400).send(invalidFields);
            if (data !== undefined && !isValidData(data)) return reply.code(400).send(invalidFields);

            const presentation = update.get({
                name: name?.trim() ?? null,
                data: data ?? null,
                updatedAt: new Date().toISOString(),
                id: request.params.id,
                userId: request.userId,
            });
            if (!presentation) return reply.code(404).send(notFound);

            return presentation;
        },
    );

    app.delete<{ Params: PresentationParams }>('/:id', async (request, reply) => {
        const result = remove.run(request.params.id, request.userId);
        if (!result.changes) return reply.code(404).send(notFound);

        return reply.code(204).send();
    });

    app.put<{ Params: PresentationParams }>('/:id/thumbnail', async (request, reply) => {
        const file = await request.file({ limits: { fileSize: 512 * 1024, files: 1 } });
        if (!file) return reply.code(400).send({ error: 'Выберите миниатюру' });

        const png = await file.toBuffer();
        if (file.fieldname !== 'thumbnail' || imageExtension(png, file.mimetype) !== 'png') {
            return reply.code(400).send({ error: 'Нужна миниатюра в формате PNG' });
        }

        const result = saveThumbnail.run(png, request.params.id, request.userId);
        if (!result.changes) return reply.code(404).send(notFound);
        return { url: `/api/presentations/${request.params.id}/thumbnail` };
    });

    app.get<{ Params: PresentationParams }>('/:id/thumbnail', async (request, reply) => {
        const row = findThumbnail.get(request.params.id, request.userId);
        if (!row?.thumbnail) return reply.code(404).send(notFound);
        return reply.type('image/png').header('Cache-Control', 'no-store').send(row.thumbnail);
    });
}
