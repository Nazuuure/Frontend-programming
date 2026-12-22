import { ZodError } from 'zod';

export function presentationError(error: unknown) {
    if (error instanceof ZodError || error instanceof SyntaxError) {
        return 'Некорректные данные презентации. Проверьте название и содержимое слайдов';
    }
    if (error instanceof TypeError) return 'Нет связи с сервером. Проверьте подключение';
    return error instanceof Error ? error.message : 'Не удалось выполнить операцию';
}
