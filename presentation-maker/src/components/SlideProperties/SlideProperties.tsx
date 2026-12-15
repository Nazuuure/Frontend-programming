import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GradientBackground, Slide } from '../../types.js';
import { axisAngle, centeredAxis, rotateAxis } from '../../utils/background.js';
import IconButton from '../Toolbar/IconButton.js';
import GradientHandles from './GradientHandles.js';
import { dispatch } from '../../editor.js';
import {
  dispatchClearSlideBackground,
  dispatchSetSlideBackgroundColor,
  dispatchSetSlideBackgroundGradient,
  dispatchSetSlideBackgroundImage,
} from '../../functions/dispatchFunctions.js';
import styles from './SlideProperties.module.css';

type Props = {
  slide: Slide;
  tools: HTMLDivElement;
  onPreview: (value: GradientBackground | null) => void;
};

function SlideProperties({ slide, tools, onPreview }: Props) {
  const [showGradient, setShowGradient] = useState(false);
  const colorInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { id: slideId, background } = slide;
  const color = background?.type === 'color' ? background.color : '#ffffff';
  const gradient = background?.type === 'gradient' ? background : undefined;
  const colors = gradient?.colors ?? [color, '#6255df'];
  const angle = gradient?.angle ?? 90;
  const gradientType = gradient?.gradientType ?? 'linear';
  const axis = gradient?.axis ?? centeredAxis(angle);
  const editing = showGradient && !!gradient;

  useEffect(() => () => onPreview(null), [editing, onPreview]);

  useEffect(() => {
    if (!editing) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGradient(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [editing]);

  function changeGradient(changes: Partial<GradientBackground>) {
    dispatch(dispatchSetSlideBackgroundGradient, { slideId, colors, angle, gradientType, axis, ...changes });
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Выберите файл изображения.');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => alert('Не удалось прочитать файл.');
    reader.onload = () => {
      const imageUrl = reader.result;
      if (typeof imageUrl !== 'string') return;
      const image = new Image();
      image.onerror = () => alert('Не удалось открыть изображение.');
      image.onload = () => {
        setShowGradient(false);
        dispatch(dispatchSetSlideBackgroundImage, { slideId, imageUrl });
      };
      image.src = imageUrl;
    };
    reader.readAsDataURL(file);
  }

  const controls = (
    <div className={styles.panel} role="group" aria-label="Фон слайда"
      onKeyDown={event => {
        if (event.key !== 'Escape') event.stopPropagation();
      }}>
      <hr />
      <IconButton icon="color" label="Цвет фона" swatch={color}
        onClick={() => colorInput.current?.click()} />
      <input hidden ref={colorInput} type="color" aria-label="Цвет фона" value={color}
        onChange={event => {
          setShowGradient(false);
          dispatch(dispatchSetSlideBackgroundColor, { slideId, color: event.target.value });
        }} />
      <IconButton icon="background" label="Добавить фоновое изображение"
        onClick={() => fileInput.current?.click()} />
      <input hidden type="file" ref={fileInput} accept="image/*" onChange={handleImageChange} />
      <IconButton icon="gradient" label="Градиент" pressed={editing} onClick={() => {
        if (!gradient) changeGradient({});
        setShowGradient(!editing);
      }} />
      <IconButton icon="clear" label="Убрать фон" onClick={() => {
        setShowGradient(false);
        dispatch(dispatchClearSlideBackground, { slideId });
      }} />
      {editing && (
        <>
          <hr />
          <IconButton icon="linear" label="Линейный градиент" pressed={gradientType === 'linear'}
            onClick={() => changeGradient({ gradientType: 'linear' })} />
          <IconButton icon="radial" label="Радиальный градиент" pressed={gradientType === 'radial'}
            onClick={() => changeGradient({ gradientType: 'radial' })} />
          {colors.map((value, index) => (
            <input key={index} type="color" aria-label={`Цвет градиента ${index + 1}`}
              title={index === 0 ? 'Начальный цвет' : 'Конечный цвет'} value={value}
              onChange={event => changeGradient({
                colors: colors.map((item, i) => i === index ? event.target.value : item),
              })} />
          ))}
          {gradientType === 'linear' && (
            <label>
              <input type="range" min="0" max="360" aria-label="Угол градиента" value={Math.round(angle)}
                onChange={event => {
                  const value = event.target.valueAsNumber;
                  changeGradient({ angle: value, axis: rotateAxis(axis, value) });
                }} />
              <output>{Math.round(angle)}°</output>
            </label>
          )}
        </>
      )}
    </div>
  );

  return (
    <>
      {createPortal(controls, tools)}
      {editing && gradient && (
        <GradientHandles axis={axis} colors={colors}
          onPreview={next => onPreview(next ? { ...gradient, axis: next } : null)}
          onCommit={next => changeGradient({ axis: next, angle: axisAngle(next) })} />
      )}
    </>
  );
}

export default SlideProperties;
