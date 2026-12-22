import { afterEach, expect, test, vi } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import { getPresentation, savePresentation } from '../services/presentation.js';

const draft = createPresentation('Доклад', 'draft');
const record = {
    id: '9a520a1b-97cf-411a-88d5-938fd122cdef',
    name: draft.name,
    updated_at: '2026-01-01T10:00:00.000Z',
    thumbnail: null,
    slide_count: 1,
    data: JSON.stringify(draft),
};

function mockServer(data = record.data) {
    const request = vi.fn(async () => Response.json({ ...record, data }));
    vi.stubGlobal('localStorage', { getItem: () => 'token' });
    vi.stubGlobal('fetch', request);
    return request;
}

afterEach(() => vi.unstubAllGlobals());

test('первое сохранение создаёт запись, повторное использует её серверный идентификатор', async () => {
    const request = mockServer();
    const id = await savePresentation(draft, null);
    await savePresentation(draft, id);
    expect(request).toHaveBeenNthCalledWith(
        1,
        '/api/presentations',
        expect.objectContaining({ method: 'POST' }),
    );
    expect(request).toHaveBeenNthCalledWith(
        2,
        `/api/presentations/${record.id}`,
        expect.objectContaining({ method: 'PUT' }),
    );
    expect(await getPresentation(id)).toEqual({ ...draft, id: record.id });
    expect(draft.id).toBe('draft');
});

test('некорректный документ не попадает на сервер или в редактор', async () => {
    const request = mockServer('{"slides":[null]}');
    await expect(savePresentation({ ...draft, name: '' }, null)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
    await expect(getPresentation(record.id)).rejects.toThrow();
});
