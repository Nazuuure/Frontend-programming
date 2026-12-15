import type { CSSProperties } from 'react';
import type { Background, GradientAxis, GradientBackground } from '../types.js';

export function axisAngle({ start, end }: GradientAxis) {
  return (Math.atan2(end.x - start.x, start.y - end.y) * 180 / Math.PI + 360) % 360;
}

export function centeredAxis(angle: number): GradientAxis {
  const radians = angle * Math.PI / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const length = Math.min(300 / Math.abs(dx), 170 / Math.abs(dy));
  return {
    start: { x: 400 - dx * length, y: 225 - dy * length },
    end: { x: 400 + dx * length, y: 225 + dy * length },
  };
}

export function rotateAxis({ start, end }: GradientAxis, angle: number): GradientAxis {
  const radians = angle * Math.PI / 180;
  const length = Math.hypot(end.x - start.x, end.y - start.y) / 2;
  const dx = Math.sin(radians) * length;
  const dy = -Math.cos(radians) * length;
  const scale = Math.min(1, 400 / Math.abs(dx), 225 / Math.abs(dy));
  const x = dx * scale;
  const y = dy * scale;
  const cx = Math.max(Math.abs(x), Math.min(800 - Math.abs(x), (start.x + end.x) / 2));
  const cy = Math.max(Math.abs(y), Math.min(450 - Math.abs(y), (start.y + end.y) / 2));
  return { start: { x: cx - x, y: cy - y }, end: { x: cx + x, y: cy + y } };
}

function positionedGradient({ start, end }: GradientAxis, gradient: GradientBackground) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const radius = Math.max(1, Math.hypot(dx, dy));
  if (gradient.gradientType === 'radial') {
    return `radial-gradient(${radius / 8}% ${radius / 4.5}% at ${start.x / 8}% ${start.y / 4.5}%, ${gradient.colors.join(', ')})`;
  }

  const span = 800 * Math.abs(dx) + 450 * Math.abs(dy);
  if (!span) return `linear-gradient(${gradient.colors.join(', ')})`;
  const first = 50 + 100 * ((start.x - 400) * dx + (start.y - 225) * dy) / span;
  const distance = 100 * radius ** 2 / span;
  const stops = gradient.colors.map((color, i, colors) =>
    `${color} ${first + distance * i / (colors.length - 1)}%`);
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
        backgroundImage: background.gradientType === 'radial'
          ? `radial-gradient(${colors})`
          : `linear-gradient(${background.angle ?? 0}deg, ${colors})`,
      };
    }
  }
}
