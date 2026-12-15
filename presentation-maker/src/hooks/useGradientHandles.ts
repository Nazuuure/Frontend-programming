import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import { useRef, useState } from 'react';
import type { GradientAxis } from '../types.js';

export type GradientHandlesProps = {
    axis: GradientAxis;
    colors: string[];
    onPreview: (axis: GradientAxis | null) => void;
    onCommit: (axis: GradientAxis) => void;
};

export function useGradientHandles({ axis, onPreview, onCommit }: GradientHandlesProps) {
    const layer = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState<GradientAxis | null>(null);
    const current = draft ?? axis;

    function move(key: keyof GradientAxis, x: number, y: number) {
        const point = { x: Math.max(0, Math.min(SLIDE_WIDTH, x)), y: Math.max(0, Math.min(SLIDE_HEIGHT, y)) };
        const other = axis[key === 'start' ? 'end' : 'start'];
        if (Math.hypot(point.x - other.x, point.y - other.y) < 24) return;
        return { ...axis, [key]: point };
    }

    function finish() {
        setDraft(null);
        onPreview(null);
    }

    function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>, key: keyof GradientAxis) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId) || !layer.current) return;
        const rect = layer.current.getBoundingClientRect();
        const next = move(
            key,
            ((event.clientX - rect.left) * SLIDE_WIDTH) / rect.width,
            ((event.clientY - rect.top) * SLIDE_HEIGHT) / rect.height,
        );
        if (next) {
            setDraft(next);
            onPreview(next);
        }
    }

    function handlePointerUp() {
        if (draft) onCommit(draft);
        finish();
    }

    function handleKeyDown(event: React.KeyboardEvent, key: keyof GradientAxis) {
        const point = current[key];
        const step = event.shiftKey ? 10 : 1;
        const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
        const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
        if (!dx && !dy) return;
        event.preventDefault();
        event.stopPropagation();
        const next = move(key, point.x + dx * step, point.y + dy * step);
        if (next) onCommit(next);
    }

    return { current, layer, handlePointerMove, handlePointerUp, handleKeyDown, finish };
}
