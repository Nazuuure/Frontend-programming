import { z } from 'zod';
import { getToken } from './auth.js';
import { savePresentation as serialize } from '../functions/presentation.js';
import {
    PresentationInfoSchema,
    PresentationRecordSchema,
    PresentationSchema,
    type Presentation,
} from '../schemas/presentation.js';

const endpoint = '/api/presentations';

export async function presentationRequest(path: string, options: RequestInit = {}) {
    const token = getToken();
    if (!token) throw new Error('Войдите в аккаунт заново');

    const response = await fetch(endpoint + path, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) throw new Error('Сессия истекла. Войдите в аккаунт заново');
    if (response.status === 404) throw new Error('Презентация не найдена');
    if (response.status === 413) throw new Error('Файл слишком большой для сохранения');
    if (!response.ok) throw new Error('Сервер не смог выполнить запрос. Попробуйте ещё раз');
    return response;
}

export async function getPresentations() {
    const response = await presentationRequest('');
    return PresentationInfoSchema.array().parse(await response.json());
}

export async function getPresentation(id: string): Promise<Presentation> {
    if (!z.uuid().safeParse(id).success) throw new Error('Презентация не найдена');
    const response = await presentationRequest(`/${id}`);
    const record = PresentationRecordSchema.parse(await response.json());
    const data = JSON.parse(record.data);
    return PresentationSchema.parse({ ...data, id: record.id, name: record.name });
}

export async function savePresentation(presentation: Presentation, serverId: string | null) {
    const data = serialize(presentation);
    const response = await presentationRequest(serverId ? `/${serverId}` : '', {
        method: serverId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: presentation.name, data }),
    });
    const record = PresentationRecordSchema.parse(await response.json());
    return record.id;
}

export async function deletePresentation(id: string) {
    await presentationRequest(`/${id}`, { method: 'DELETE' });
}
