import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { createApp } from '../src/app.js';

const app = createApp(':memory:', randomUUID());
after(() => app.close());

const presentations = '/api/presentations';
const credentials = { email: 'student@example.com', password: 'secret123' };
const data = JSON.stringify({ id: 'demo', name: 'Доклад', slides: [{ id: '1', objects: [] }] });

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
    assert.deepEqual((await app.inject({ url: presentations, headers: other })).json(), []);
    assert.equal((await app.inject({ url, headers: other })).statusCode, 404);
    assert.equal((await app.inject({ method: 'PUT', url, headers: other, payload })).statusCode, 404);
    assert.equal((await app.inject({ method: 'DELETE', url, headers: other })).statusCode, 404);

    const rename = await app.inject({ method: 'PUT', url, headers, payload: { name: 'Итоги' } });
    assert.equal(rename.json().data, data);
    const newData = JSON.stringify({ slides: [] });
    const edit = await app.inject({ method: 'PUT', url, headers, payload: { data: newData } });
    assert.equal(edit.json().name, 'Итоги');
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
