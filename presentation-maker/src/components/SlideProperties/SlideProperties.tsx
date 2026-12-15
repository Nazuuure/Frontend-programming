import ImageUpload from '../ImageUpload/ImageUpload.js';
import IconButton from '../IconButton/IconButton.js';
import { useSlideProperties } from '../../hooks/useSlideProperties.js';
import GradientHandles from '../GradientHandles/GradientHandles.js';
import { createPortal } from 'react-dom';
import type { GradientBackground, Slide } from '../../types.js';
import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
    slide: Slide;
    toolbarContainer: HTMLDivElement;
    onPreview: (value: GradientBackground | null) => void;
};

function SlideProperties({ slide, toolbarContainer, onPreview }: SlidePropertiesProps) {
    const {
        colorInput,
        color,
        editing,
        gradientType,
        colors,
        angle,
        axis,
        changeGradient,
        handleUpload,
        changeColor,
        toggleGradient,
        clearBackground,
        changeGradientColor,
        changeAngle,
        previewAxis,
        commitAxis,
    } = useSlideProperties(slide, onPreview);
    const controls = (
        <div
            className={styles.panel}
            role="group"
            onKeyDown={(event) => {
                if (event.key !== 'Escape') event.stopPropagation();
            }}
        >
            <hr />
            <IconButton
                icon="color"
                label="Цвет фона"
                swatch={color}
                onClick={() => colorInput.current?.click()}
            />
            <input
                hidden
                ref={colorInput}
                type="color"
                title="Цвет фона"
                value={color}
                onChange={(event) => changeColor(event.target.value)}
            />
            <ImageUpload icon="background" label="Добавить фоновое изображение" onUpload={handleUpload} />
            <IconButton icon="gradient" label="Градиент" pressed={editing} onClick={toggleGradient} />
            <IconButton icon="clear" label="Убрать фон" onClick={clearBackground} />
            {editing && (
                <>
                    <hr />
                    <IconButton
                        icon="linear"
                        label="Линейный градиент"
                        pressed={gradientType === 'linear'}
                        onClick={() => changeGradient({ gradientType: 'linear' })}
                    />
                    <IconButton
                        icon="radial"
                        label="Радиальный градиент"
                        pressed={gradientType === 'radial'}
                        onClick={() => changeGradient({ gradientType: 'radial' })}
                    />
                    {colors.map((value, index) => (
                        <input
                            key={index}
                            type="color"
                            title={index === 0 ? 'Начальный цвет' : 'Конечный цвет'}
                            value={value}
                            onChange={(event) => changeGradientColor(index, event.target.value)}
                        />
                    ))}
                    {gradientType === 'linear' && (
                        <label>
                            <input
                                type="range"
                                min="0"
                                max="360"
                                title="Угол градиента"
                                value={Math.round(angle)}
                                onChange={(event) => changeAngle(event.target.valueAsNumber)}
                            />
                            <output>{Math.round(angle)}°</output>
                        </label>
                    )}
                </>
            )}
        </div>
    );

    return (
        <>
            {createPortal(controls, toolbarContainer)}
            {editing && (
                <GradientHandles axis={axis} colors={colors} onPreview={previewAxis} onCommit={commitAxis} />
            )}
        </>
    );
}

export default SlideProperties;
