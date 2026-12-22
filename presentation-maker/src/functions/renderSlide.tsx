import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import SlideView from '../components/SlideView/SlideView.js';
import type { Slide } from '../types.js';

export async function renderSlide(slide: Slide, scale: number) {
    const { default: html2canvas } = await import('html2canvas');
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;inset:0 auto auto 0;z-index:-1;pointer-events:none';
    container.setAttribute('aria-hidden', 'true');
    document.body.append(container);
    const root = createRoot(container);

    try {
        flushSync(() => root.render(<SlideView slide={slide} />));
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
