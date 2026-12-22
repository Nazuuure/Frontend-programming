import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import SlideView from '../components/SlideView/SlideView.js';
import type { Slide } from '../types.js';

async function inlineImage(url: string) {
    if (!url.startsWith('/uploads/presentations/')) return url;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Изображение недоступно');
    const blob = await response.blob();

    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function prepareSlide(slide: Slide): Promise<Slide> {
    const objects = await Promise.all(
        slide.objects.map(async (object) =>
            object.type === 'image' ? { ...object, imageUrl: await inlineImage(object.imageUrl) } : object,
        ),
    );

    const background = slide.background;
    if (background?.type !== 'image') return { ...slide, objects };
    const src = await inlineImage('src' in background ? background.src : background.url);
    return { ...slide, objects, background: { type: 'image', src } };
}

export async function renderSlide(slide: Slide, scale: number) {
    const { default: html2canvas } = await import('html2canvas');
    const prepared = await prepareSlide(slide);
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;inset:0 auto auto 0;z-index:-1;pointer-events:none';
    container.setAttribute('aria-hidden', 'true');
    document.body.append(container);
    const root = createRoot(container);

    try {
        flushSync(() => root.render(<SlideView slide={prepared} />));
        const page = container.firstElementChild as HTMLElement;
        await Promise.all(Array.from(page.querySelectorAll('img'), (image) => image.decode()));
        await document.fonts.ready;
        const offset = scale / (scale + 1);
        return await html2canvas(page, {
            scale,
            foreignObjectRendering: true,
            x: offset,
            y: offset,
            logging: false,
            backgroundColor: '#ffffff',
            ignoreElements: (element) => element.id === 'root',
        });
    } finally {
        root.unmount();
        container.remove();
    }
}

export async function createThumbnail(slide: Slide) {
    const source = await renderSlide(slide, 1);
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Не удалось создать миниатюру');
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Не удалось создать миниатюру'));
        });
    });
}
