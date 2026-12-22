import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { createApp } from '../src/app.js';

const app = createApp(':memory:', randomUUID());
after(() => app.close());

const presentations = '/api/presentations';
const credentials = { email: 'student@example.com', password: 'secret123' };
const data = JSON.stringify({ id: 'demo', name: 'Доклад', slides: [{ id: '1', objects: [] }] });

const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
);

async function upload(url: string, headers: { authorization: string }, bytes: Buffer) {
    const form = new FormData();
    const image = url.endsWith('/upload');
    form.append(
        image ? 'file' : 'thumbnail',
        new Blob([new Uint8Array(bytes)], { type: 'image/png' }),
        'slide.png',
    );
    const body = new Response(form);
    return app.inject({
        method: image ? 'POST' : 'PUT',
        url,
        headers: { ...headers, 'content-type': body.headers.get('content-type')! },
        payload: Buffer.from(await body.arrayBuffer()),
    });
}

async function register(email: string) {
    const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: { ...credentials, email },
    });
    assert.equal(response.statusCode, 201);
    return { authorization: `Bearer ${response.json().token}` };
}

test('регистрация, повторный email и вход без передачи пароля в ответе', async () => {
    const url = '/api/auth/register';
    for (const fields of [{ email: 'ошибка' }, { password: '123' }, { password: 'я'.repeat(37) }]) {
        const response = await app.inject({ method: 'POST', url, payload: { ...credentials, ...fields } });
        assert.equal(response.statusCode, 400);
    }

    await register(credentials.email);
    const duplicate = await app.inject({
        method: 'POST',
        url,
        payload: { ...credentials, email: credentials.email.toUpperCase() },
    });
    assert.equal(duplicate.statusCode, 409);

    const login = { method: 'POST', url: '/api/auth/login' } as const;
    const wrong = await app.inject({ ...login, payload: { ...credentials, password: 'wrong' } });
    assert.equal(wrong.statusCode, 401);

    const response = await app.inject({ ...login, payload: credentials });
    const { user, token } = response.json();
    assert.equal(response.statusCode, 200);
    assert.deepEqual(user, { id: user.id, email: credentials.email });
    const list = await app.inject({ url: presentations, headers: { authorization: `Bearer ${token}` } });
    assert.equal(list.statusCode, 200);
    assert.deepEqual(list.json(), []);
});

test('без токена и с неверным токеном доступ закрыт', async () => {
    assert.equal((await app.inject(presentations)).statusCode, 401);
    const headers = { authorization: 'Bearer invalid' };
    assert.equal((await app.inject({ url: presentations, headers })).statusCode, 401);
});

test('профиль доступен по действующему токену и не содержит пароля', async () => {
    const url = '/api/auth/me';
    const email = 'profile@example.com';
    const headers = await register(email);
    const profile = await app.inject({ url, headers });

    assert.equal(profile.statusCode, 200);
    assert.ok(profile.json().id);
    assert.deepEqual(profile.json(), { id: profile.json().id, email });
    assert.equal((await app.inject(url)).statusCode, 401);
    const invalid = { authorization: 'Bearer invalid' };
    assert.equal((await app.inject({ url, headers: invalid })).statusCode, 401);
});

test('только владелец видит, изменяет и удаляет презентацию', async () => {
    const headers = await register('owner@example.com');
    const other = await register('other@example.com');
    const payload = { name: 'Доклад', data, user_id: 'чужой идентификатор' };
    const created = await app.inject({ method: 'POST', url: presentations, headers, payload });
    assert.equal(created.statusCode, 201);
    const { id } = created.json();
    const url = `${presentations}/${id}`;

    const list = await app.inject({ url: presentations, headers });
    assert.equal(list.json()[0].id, id);
    assert.equal(list.json()[0].data, undefined);
    assert.equal(list.json()[0].slide_count, 1);
    assert.deepEqual((await app.inject({ url: presentations, headers: other })).json(), []);
    assert.equal((await app.inject({ url, headers: other })).statusCode, 404);
    assert.equal((await app.inject({ method: 'PUT', url, headers: other, payload })).statusCode, 404);
    assert.equal((await app.inject({ method: 'DELETE', url, headers: other })).statusCode, 404);

    const rename = await app.inject({ method: 'PUT', url, headers, payload: { name: 'Итоги' } });
    assert.equal(rename.json().data, data);
    const newData = JSON.stringify({ slides: [] });
    const edit = await app.inject({ method: 'PUT', url, headers, payload: { data: newData } });
    assert.equal(edit.json().name, 'Итоги');
    assert.equal(edit.json().slide_count, 0);
    assert.equal((await app.inject({ url, headers })).json().data, newData);

    assert.equal((await app.inject({ method: 'DELETE', url, headers })).statusCode, 204);
    assert.equal((await app.inject({ url, headers })).statusCode, 404);
});

test('сервер отклоняет пустое название, повреждённый JSON и пустое обновление', async () => {
    const headers = await register('validation@example.com');
    const create = { method: 'POST', url: presentations, headers } as const;
    for (const payload of [
        { name: ' ', data },
        { name: 'Доклад', data: '{' },
        { name: 'Доклад', data: '{"slides":null}' },
        { name: 'А'.repeat(201), data },
    ]) {
        assert.equal((await app.inject({ ...create, payload })).statusCode, 400);
    }

    const created = await app.inject({ ...create, payload: { name: 'Доклад', data } });
    const url = `${presentations}/${created.json().id}`;
    for (const payload of [{}, { name: null }, { data: '{' }]) {
        const response = await app.inject({ method: 'PUT', url, headers, payload });
        assert.equal(response.statusCode, 400);
    }
    assert.equal((await app.inject({ url, headers })).json().data, data);
});

test('миниатюру видит и меняет только владелец, после изменения слайдов старая картинка исчезает', async () => {
    const owner = await register('preview@example.com');
    const other = await register('guest@example.com');
    const created = await app.inject({
        method: 'POST',
        url: presentations,
        headers: owner,
        payload: { name: 'Доклад', data },
    });
    const document = `${presentations}/${created.json().id}`;
    const url = `${document}/thumbnail`;

    assert.equal((await upload(url, owner, Buffer.from('текст'))).statusCode, 400);
    assert.equal((await upload(url, other, png)).statusCode, 404);
    assert.deepEqual((await upload(url, owner, png)).json(), { url });
    assert.equal((await app.inject(url)).statusCode, 401);
    assert.equal((await app.inject({ url, headers: other })).statusCode, 404);
    const list = await app.inject({ url: presentations, headers: owner });
    assert.equal(list.json()[0].thumbnail, url);
    const image = await app.inject({ url, headers: owner });
    assert.equal(image.headers['content-type'], 'image/png');
    assert.deepEqual(image.rawPayload, png);

    const edit = { method: 'PUT', url: document, headers: owner } as const;
    const renamed = await app.inject({ ...edit, payload: { name: 'Новое название' } });
    assert.equal(renamed.json().thumbnail, url);
    const changed = await app.inject({ ...edit, payload: { data: '{"slides":[]}' } });
    assert.equal(changed.json().thumbnail, null);
    assert.equal((await app.inject({ url, headers: owner })).statusCode, 404);
});

test('сервер принимает изображение с токеном и возвращает статическую ссылку', async () => {
    const headers = await register('image@example.com');
    const url = presentations + '/upload';
    assert.equal((await upload(url, { authorization: '' }, png)).statusCode, 401);
    assert.equal((await upload(url, headers, Buffer.from('ошибка'))).statusCode, 400);
    assert.equal((await upload(url, headers, Buffer.alloc(5 * 1024 * 1024 + 1))).statusCode, 413);
    const response = await upload(url, headers, png);
    assert.equal(response.statusCode, 200);
    const path = response.json().url;
    assert.match(path, /^\/uploads\/presentations\/[a-f0-9-]+\.png$/);
    try {
        const image = await app.inject(path);
        assert.equal(image.headers['content-type'], 'image/png');
        assert.deepEqual(image.rawPayload, png);
    } finally {
        await unlink(join(import.meta.dirname, '..', path));
    }
});
