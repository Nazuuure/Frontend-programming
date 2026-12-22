import { expect, test } from 'vitest';
import server, { fetchPresentations, removePresentationAsync } from '../store/slices/serverSlice.js';

test('Redux показывает загрузку, меняет список после удаления и сохраняет текст ошибки', () => {
    const item = {
        id: 'one',
        name: 'Доклад',
        updated_at: new Date().toISOString(),
        thumbnail: null,
        slide_count: 1,
    };
    const loading = server(undefined, fetchPresentations.pending('list', undefined));
    expect(loading.status).toBe('loading');
    const loaded = server(loading, fetchPresentations.fulfilled([item], 'list', undefined));
    expect(loaded.status).toBe('idle');
    expect(loaded.items).toEqual([item]);
    const failed = server(loaded, removePresentationAsync.rejected(new Error('Ошибка'), 'delete', item.id));
    expect(failed.error).toBe('Ошибка');
    expect(failed.items).toEqual([item]);
    const deleting = server(failed, removePresentationAsync.pending('delete', item.id));
    const deleted = server(deleting, removePresentationAsync.fulfilled(undefined, 'delete', item.id));
    expect(deleted).toMatchObject({ status: 'idle', error: null, items: [] });
});
