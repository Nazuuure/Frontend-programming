import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SlideObject } from '../types.js';

const MIN_SIZE = 30;

type Size = { width: number; height: number };
type ResizeData = Size & {
    startX: number;
    startY: number;
    controller: AbortController;
};

export function useResize(
    object: SlideObject,
    scale: number,
    onResizeEnd?: (id: string, width: number, height: number) => void,
) {
    const resizeRef = useRef<ResizeData | null>(null);
    const [previewSize, setPreviewSize] = useState<Size | null>(null);
    const size = previewSize ?? object;

    useEffect(() => () => resizeRef.current?.controller.abort(), []);

    const handleResizePointerDown = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            event.stopPropagation();
            if (!onResizeEnd || event.button !== 0 || !scale || resizeRef.current) return;
            event.preventDefault();
            const handle: HTMLDivElement = event.currentTarget;
            const { pointerId } = event;
            // Маркер получит завершающий клик, даже если курсор вышел за его границы.
            handle.setPointerCapture(pointerId);

            const controller = new AbortController();
            const { signal } = controller;
            resizeRef.current = {
                startX: event.clientX,
                startY: event.clientY,
                width: object.width,
                height: object.height,
                controller,
            };

            const getSize = (event: PointerEvent) => {
                const start = resizeRef.current;
                if (!start) return null;
                const width = start.width + (event.clientX - start.startX) / scale;
                const height = start.height + (event.clientY - start.startY) / scale;

                return {
                    width: Math.max(MIN_SIZE, Math.min(width, SLIDE_WIDTH - object.x)),
                    height: Math.max(MIN_SIZE, Math.min(height, SLIDE_HEIGHT - object.y)),
                };
            };

            const stopResize = () => {
                controller.abort();
                resizeRef.current = null;
                setPreviewSize(null);
            };

            handle.addEventListener(
                'pointermove',
                (event) => {
                    if (event.pointerId === pointerId) setPreviewSize(getSize(event));
                },
                { signal },
            );

            handle.addEventListener(
                'pointerup',
                (event) => {
                    if (event.pointerId !== pointerId) return;
                    const result = getSize(event);
                    stopResize();
                    if (result && (result.width !== object.width || result.height !== object.height)) {
                        onResizeEnd(object.id, result.width, result.height);
                    }
                },
                { signal },
            );

            handle.addEventListener('lostpointercapture', stopResize, { signal });
            window.addEventListener('blur', stopResize, { signal });
        },
        [object, scale, onResizeEnd],
    );

    return { size, handleResizePointerDown };
}
