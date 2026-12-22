import { expect, test } from 'vitest';
import { validateCredentials } from '../functions/validateCredentials.js';

test('проверяет почту и пароль до отправки формы', () => {
    expect(validateCredentials(' name@example.com ', '123456')).toEqual({});
    expect(validateCredentials('name@example', '12345')).toEqual({
        email: expect.any(String),
        password: expect.any(String),
    });
    expect(validateCredentials('a b@example.com', '123456').email).toBeDefined();
    expect(validateCredentials('', '').email).toBeDefined();
});

test('различает длину пароля в символах и в байтах UTF-8', () => {
    const email = 'name@example.com';
    expect(validateCredentials(email, '🙂🙂🙂').password).toBeDefined();
    expect(validateCredentials(email, 'я'.repeat(36))).toEqual({});
    expect(validateCredentials(email, 'я'.repeat(37)).password).toBeDefined();
});
