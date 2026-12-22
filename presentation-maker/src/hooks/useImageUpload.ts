import { useRef, useState } from 'react';
import { uploadSlideImage } from '../services/storage.js';
import { showToast } from '../store/slices/toastSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useImageUpload(onUpload: (imageUrl: string) => void) {
    const fileInput = useRef<HTMLInputElement>(null);
    const [pending, setPending] = useState(false);
    const dispatch = useAppDispatch();

    async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file || pending) return;

        if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
            dispatch(showToast({ type: 'error', message: 'Выберите изображение PNG, JPEG, GIF или WebP' }));
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            dispatch(showToast({ type: 'error', message: 'Размер изображения превышает 5 МиБ' }));
            return;
        }

        setPending(true);
        const preview = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = preview;
            await image.decode();
            const url = await uploadSlideImage(file);
            if (fileInput.current) onUpload(url);
        } catch {
            dispatch(
                showToast({
                    type: 'error',
                    message: 'Не удалось загрузить изображение. Проверьте файл и подключение к серверу.',
                }),
            );
        } finally {
            URL.revokeObjectURL(preview);
            setPending(false);
        }
    }

    return { fileInput, handleFileChange, pending, openFile: () => fileInput.current?.click() };
}
