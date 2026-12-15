import { useRef } from 'react';

export function useImageUpload(onUpload: (imageUrl: string) => void) {
    const fileInput = useRef<HTMLInputElement>(null);

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Выберите файл изображения.');
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => alert('Не удалось прочитать файл.');
        reader.onload = () => {
            const imageUrl = reader.result;
            if (typeof imageUrl !== 'string') return;

            const image = new Image();
            image.onerror = () =>
                alert('Не удалось открыть изображение. Проверьте файл или выберите другой.');

            image.onload = () => onUpload(imageUrl);
            image.src = imageUrl;
        };
        reader.readAsDataURL(file);
    }

    return { fileInput, handleFileChange, openFile: () => fileInput.current?.click() };
}
