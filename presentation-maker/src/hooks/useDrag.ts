import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Slide } from '../types.js';
import { dispatch } from '../editor.js';
import { dispatchMoveObjects } from '../functions/dispatchFunctions.js';

export function useDrag(slide: Slide, selectedObjectIds: string[], scale: number) {
    const slideRef = useRef<HTMLDivElement>(null);
    const dragController = useRef<AbortController | null>(null);
    const dragged = useRef(false);
    const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);

    useEffect(() => () => dragController.current?.abort(), []);

    const handleDragStart = useCallback(
        (startEvent: React.MouseEvent) => {
            const container = slideRef.current;
            const objects = slide.objects.filter((obj) => selectedObjectIds.includes(obj.id));
            if (!container || !objects.length || !scale) return;

            const getPoint = (event: MouseEvent) => {
                const rect = container.getBoundingClientRect();
                return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
            };
            const start = getPoint(startEvent.nativeEvent);

            // Ограничиваем смещение всей группы, сохраняя расстояния между объектами.
            const minX = -Math.min(...objects.map((obj) => obj.x));
            const minY = -Math.min(...objects.map((obj) => obj.y));
            const maxX = SLIDE_WIDTH - Math.max(...objects.map((obj) => obj.x + obj.width));
            const maxY = SLIDE_HEIGHT - Math.max(...objects.map((obj) => obj.y + obj.height));
            const getOffset = (event: MouseEvent) => {
                const point = getPoint(event);
                return {
                    x: Math.max(minX, Math.min(maxX, point.x - start.x)),
                    y: Math.max(minY, Math.min(maxY, point.y - start.y)),
                };
            };

            dragController.current?.abort();
            const controller = new AbortController();
            dragController.current = controller;
            const { signal } = controller;

            document.addEventListener(
                'mousemove',
                (event) => {
                    if (event.clientX !== startEvent.clientX || event.clientY !== startEvent.clientY)
                        dragged.current = true;
                    setOffset(getOffset(event));
                },
                { signal },
            );

            const stopDrag = () => {
                controller.abort();
                setOffset(null);
            };
            window.addEventListener('blur', stopDrag, { signal });
            document.addEventListener(
                'mouseup',
                (event) => {
                    if (event.button !== 0) return;
                    stopDrag();
                    if (!dragged.current) return;
                    const delta = getOffset(event);
                    if (!delta.x && !delta.y) return;

                    dispatch(dispatchMoveObjects, { slideId: slide.id, objectIds: selectedObjectIds, delta });
                },
                { signal },
            );
        },
        [slide, selectedObjectIds, scale],
    );

    const handleMouseDownCapture = useCallback(() => {
        dragged.current = false;
    }, []);

    const handleClickCapture = useCallback((event: React.MouseEvent) => {
        // Клик после перетаскивания не должен снимать выделение группы.
        if (dragged.current) event.stopPropagation();
    }, []);

    return { slideRef, offset, handleDragStart, handleMouseDownCapture, handleClickCapture };
}
