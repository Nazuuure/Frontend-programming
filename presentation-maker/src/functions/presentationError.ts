import { ZodError } from 'zod';

export function presentationError(error: unknown) {
    if (error instanceof ZodError || error instanceof SyntaxError) {
        return 'Некорректные данные презентации. Проверьте название и содержимое слайдов';
    }
    if (error instanceof TypeError) return 'Нет связи с сервером. Проверьте подключение';
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
        return error.message;
    }
    return 'Не удалось выполнить операцию';
}
