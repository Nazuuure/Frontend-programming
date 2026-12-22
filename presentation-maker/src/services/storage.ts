import { z } from 'zod';
import { presentationRequest } from './presentation.js';

export async function uploadThumbnail(presentationId: string, file: Blob) {
    const body = new FormData();
    body.append('thumbnail', file, 'slide.png');
    const path = `/${presentationId}/thumbnail`;
    const response = await presentationRequest(path, { method: 'PUT', body });
    const result = z.object({ url: z.literal(`/api/presentations${path}`) }).parse(await response.json());
    return result.url;
}

export async function getThumbnail(presentationId: string) {
    const response = await presentationRequest(`/${presentationId}/thumbnail`);
    return response.blob();
}

export async function uploadSlideImage(file: File) {
    const body = new FormData();
    body.append('file', file);
    const response = await presentationRequest('/upload', { method: 'POST', body });
    const url = z.string().regex(/^\/uploads\/presentations\/[a-f0-9-]+\.(png|jpg|gif|webp)$/);
    return z.object({ url }).parse(await response.json()).url;
}
