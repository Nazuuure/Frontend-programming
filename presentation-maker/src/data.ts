import type { Presentation } from './types.js';
import { createPresentation } from './functions/presentation.js';
import { addSlide, setSlideBackgroundColor } from './functions/slide.js';
import { addTextObject } from './functions/objects.js';

function createTestPresentation(): Presentation {
    let presentation = createPresentation('Тестовая презентация', 'presentation');

    let slide1 = presentation.slides[0];

    slide1 = setSlideBackgroundColor(slide1, '#f0f0f0');
    slide1 = addTextObject(slide1, 'object-1', {
        content: 'Добро пожаловать!',
        x: 50,
        y: 50,
        width: 400,
        height: 60,
        fontFamily: 'Arial',
        fontSize: 32,
        fontColor: '#333333',
    });
    slide1 = addTextObject(slide1, 'object-2', {
        content: 'Лабораторная работа #2',
        x: 50,
        y: 120,
        width: 400,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 20,
        fontColor: '#666666',
    });

    presentation = addSlide(presentation, 'slide-2');
    let slide2 = presentation.slides[1];

    slide2 = setSlideBackgroundColor(slide2, '#ffffff');
    slide2 = addTextObject(slide2, 'object-3', {
        content: 'Список задач:',
        x: 50,
        y: 50,
        width: 300,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 24,
        fontColor: '#000000',
    });
    slide2 = addTextObject(slide2, 'object-4', {
        content: '1. Разработать интерфейс',
        x: 50,
        y: 100,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });
    slide2 = addTextObject(slide2, 'object-5', {
        content: '2. Добавить интерактивность',
        x: 50,
        y: 140,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });
    slide2 = addTextObject(slide2, 'object-6', {
        content: '3. Выделить общие компоненты',
        x: 50,
        y: 180,
        width: 300,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 18,
        fontColor: '#333333',
    });

    presentation = addSlide(presentation, 'slide-3');
    let slide3 = presentation.slides[2];

    slide3 = setSlideBackgroundColor(slide3, '#e8f5e9');
    slide3 = addTextObject(slide3, 'object-7', {
        content: 'Итоги работы:',
        x: 50,
        y: 50,
        width: 300,
        height: 40,
        fontFamily: 'Arial',
        fontSize: 24,
        fontColor: '#2e7d32',
    });
    slide3 = addTextObject(slide3, 'object-8', {
        content: 'Готово!',
        x: 50,
        y: 120,
        width: 200,
        height: 60,
        fontFamily: 'Arial',
        fontSize: 36,
        fontColor: '#4caf50',
    });

    return { ...presentation, slides: [slide1, slide2, slide3] };
}

export { createTestPresentation };
