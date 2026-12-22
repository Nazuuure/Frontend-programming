import { expect, test } from 'vitest';
import { createTestPresentation } from '../data.js';
import { validatePresentation } from '../functions/validatePresentation.js';

test('принимает файл редактора и возвращает путь к ошибочному полю', () => {
    const data = createTestPresentation();
    const valid = validatePresentation(JSON.parse(JSON.stringify(data)));
    expect(valid).toEqual({ ok: true, data });

    const invalid = validatePresentation({ ...data, slides: [{ id: 'one', objects: null }] });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.errors[0]).toContain('slides.0.objects');
});
