import { z } from 'zod';
import { PresentationSchema } from '../schemas/presentation.js';

export function validatePresentation(data: unknown) {
    const result = PresentationSchema.safeParse(data, { error: z.locales.ru().localeError });
    if (result.success) return { ok: true as const, data: result.data };

    const errors = result.error.issues.map((issue) => {
        const path = issue.path.join('.');
        return path ? `${path} — ${issue.message}` : issue.message;
    });
    return { ok: false as const, errors };
}
