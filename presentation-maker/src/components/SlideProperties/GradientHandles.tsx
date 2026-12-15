import { useRef, useState } from 'react';
import type { GradientAxis } from '../../types.js';
import styles from './SlideProperties.module.css';

type Props = {
  axis: GradientAxis;
  colors: string[];
  onPreview: (axis: GradientAxis | null) => void;
  onCommit: (axis: GradientAxis) => void;
};

export default function GradientHandles({ axis, colors, onPreview, onCommit }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<GradientAxis | null>(null);
  const current = draft ?? axis;
  const { start, end } = current;

  function move(key: keyof GradientAxis, x: number, y: number) {
    const point = { x: Math.max(0, Math.min(800, x)), y: Math.max(0, Math.min(450, y)) };
    const other = axis[key === 'start' ? 'end' : 'start'];
    if (Math.hypot(point.x - other.x, point.y - other.y) < 24) return;
    return { ...axis, [key]: point };
  }

  function finish() {
    setDraft(null);
    onPreview(null);
  }

  return (
    <div ref={layer} className={styles.layer}>
      <svg width="100%" height="100%" viewBox="0 0 800 450">
        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="white" strokeWidth="4" />
        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#34304b" strokeWidth="1.5" />
      </svg>
      {(['start', 'end'] as const).map(key => {
        const label = key === 'start' ? 'Начало градиента' : 'Конец градиента';
        const point = current[key];
        return (
          <button key={key} className={styles.handle} aria-label={label} title={label}
            style={{
              left: `clamp(10px, ${point.x / 8}%, 100% - 10px)`,
              top: `clamp(10px, ${point.y / 4.5}%, 100% - 10px)`,
              backgroundColor: key === 'start' ? colors[0] : colors[colors.length - 1],
            }}
            onPointerDown={event => {
              if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId) || !layer.current) return;
              const rect = layer.current.getBoundingClientRect();
              const next = move(key, (event.clientX - rect.left) * 800 / rect.width,
                (event.clientY - rect.top) * 450 / rect.height);
              if (next) {
                setDraft(next);
                onPreview(next);
              }
            }}
            onPointerUp={() => {
              if (draft) onCommit(draft);
              finish();
            }}
            onPointerCancel={finish}
            onKeyDown={event => {
              const step = event.shiftKey ? 10 : 1;
              const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
              const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
              if (!dx && !dy) return;
              event.preventDefault();
              event.stopPropagation();
              const next = move(key, point.x + dx * step, point.y + dy * step);
              if (next) onCommit(next);
            }}
          />
        );
      })}
    </div>
  );
}
