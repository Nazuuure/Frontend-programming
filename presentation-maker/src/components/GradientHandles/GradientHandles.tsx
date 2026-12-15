import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../../constants.js';
import { useGradientHandles, type GradientHandlesProps } from '../../hooks/useGradientHandles.js';
import styles from './GradientHandles.module.css';

export default function GradientHandles(props: GradientHandlesProps) {
    const { colors } = props;
    const { current, layer, handlePointerMove, handlePointerUp, handleKeyDown, finish } =
        useGradientHandles(props);
    const { start, end } = current;

    return (
        <div ref={layer} className={styles.layer}>
            <svg width="100%" height="100%" viewBox={`0 0 ${SLIDE_WIDTH} ${SLIDE_HEIGHT}`}>
                <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="white" strokeWidth="4" />
                <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#34304b" strokeWidth="1.5" />
            </svg>
            {(['start', 'end'] as const).map((key) => {
                const label = key === 'start' ? 'Начало градиента' : 'Конец градиента';
                const point = current[key];
                return (
                    <button
                        key={key}
                        className={styles.handle}
                        title={label}
                        style={{
                            left: `clamp(10px, ${(point.x * 100) / SLIDE_WIDTH}%, 100% - 10px)`,
                            top: `clamp(10px, ${(point.y * 100) / SLIDE_HEIGHT}%, 100% - 10px)`,
                            backgroundColor: key === 'start' ? colors[0] : colors[colors.length - 1],
                        }}
                        onPointerDown={(event) => {
                            if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId);
                        }}
                        onPointerMove={(event) => handlePointerMove(event, key)}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={finish}
                        onKeyDown={(event) => handleKeyDown(event, key)}
                    />
                );
            })}
        </div>
    );
}
