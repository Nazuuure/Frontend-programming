import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../constants.js';
import type { CSSProperties } from 'react';
import type { Background, GradientAxis, GradientBackground } from '../types.js';

export function axisAngle({ start, end }: GradientAxis) {
    return ((Math.atan2(end.x - start.x, start.y - end.y) * 180) / Math.PI + 360) % 360;
}

export function centeredAxis(angle: number): GradientAxis {
    const radians = (angle * Math.PI) / 180;
    const dx = Math.sin(radians);
    const dy = -Math.cos(radians);
    const length = Math.min(300 / Math.abs(dx), 170 / Math.abs(dy));
    return {
        start: { x: SLIDE_WIDTH / 2 - dx * length, y: SLIDE_HEIGHT / 2 - dy * length },
        end: { x: SLIDE_WIDTH / 2 + dx * length, y: SLIDE_HEIGHT / 2 + dy * length },
    };
}

export function rotateAxis({ start, end }: GradientAxis, angle: number): GradientAxis {
    const radians = (angle * Math.PI) / 180;
    const length = Math.hypot(end.x - start.x, end.y - start.y) / 2;
    const dx = Math.sin(radians) * length;
    const dy = -Math.cos(radians) * length;
    const scale = Math.min(1, SLIDE_WIDTH / 2 / Math.abs(dx), SLIDE_HEIGHT / 2 / Math.abs(dy));
    const x = dx * scale;
    const y = dy * scale;
    const cx = Math.max(Math.abs(x), Math.min(SLIDE_WIDTH - Math.abs(x), (start.x + end.x) / 2));
    const cy = Math.max(Math.abs(y), Math.min(SLIDE_HEIGHT - Math.abs(y), (start.y + end.y) / 2));
    return { start: { x: cx - x, y: cy - y }, end: { x: cx + x, y: cy + y } };
}

function positionedGradient({ start, end }: GradientAxis, gradient: GradientBackground) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const radius = Math.max(1, Math.hypot(dx, dy));
    if (gradient.gradientType === 'radial') {
        const width = (radius * 100) / SLIDE_WIDTH;
        const height = (radius * 100) / SLIDE_HEIGHT;
        const x = (start.x * 100) / SLIDE_WIDTH;
        const y = (start.y * 100) / SLIDE_HEIGHT;
        return `radial-gradient(${width}% ${height}% at ${x}% ${y}%, ${gradient.colors.join(', ')})`;
    }

    const span = SLIDE_WIDTH * Math.abs(dx) + SLIDE_HEIGHT * Math.abs(dy);
    if (!span) return `linear-gradient(${gradient.colors.join(', ')})`;
    const first = 50 + (100 * ((start.x - SLIDE_WIDTH / 2) * dx + (start.y - SLIDE_HEIGHT / 2) * dy)) / span;
    const distance = (100 * radius ** 2) / span;
    const stops = gradient.colors.map(
        (color, index, colors) => `${color} ${first + (distance * index) / (colors.length - 1)}%`,
    );
    return `linear-gradient(${axisAngle({ start, end })}deg, ${stops.join(', ')})`;
}

export function getBackgroundStyle(background: Background = { type: 'none' }): CSSProperties {
    switch (background.type) {
        case 'none':
            return { backgroundColor: '#ffffff' };
        case 'color':
            return { backgroundColor: background.color };
        case 'image': {
            const src = 'src' in background ? background.src : background.url;
            return {
                backgroundImage: `url("${src}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            };
        }
        case 'gradient': {
            if (background.axis) return { backgroundImage: positionedGradient(background.axis, background) };
            const colors = background.colors.join(', ');
            return {
                backgroundImage:
                    background.gradientType === 'radial'
                        ? `radial-gradient(${colors})`
                        : `linear-gradient(${background.angle ?? 0}deg, ${colors})`,
            };
        }
    }
}
