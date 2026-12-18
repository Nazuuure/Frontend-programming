import { useEffect, useRef, useState } from 'react';
import type { GradientBackground, GradientAxis, Slide } from '../types.js';
import { axisAngle, centeredAxis, rotateAxis } from '../functions/background.js';
import {
    clearSlideBackground,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage,
} from '../store/slices/presentationSlice.js';
import { useAppDispatch } from './useAppDispatch.js';

export function useSlideProperties(slide: Slide, onPreview: (value: GradientBackground | null) => void) {
    const dispatch = useAppDispatch();
    const [showGradient, setShowGradient] = useState(false);
    const colorInput = useRef<HTMLInputElement>(null);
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
        const close = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setShowGradient(false);
        };
        window.addEventListener('keydown', close);
        return () => window.removeEventListener('keydown', close);
    }, [editing]);

    function changeGradient(changes: Partial<GradientBackground>) {
        dispatch(
            setSlideBackgroundGradient({
                slideId,
                colors,
                angle,
                gradientType,
                axis,
                ...changes,
            }),
        );
    }

    function handleUpload(imageUrl: string) {
        setShowGradient(false);
        dispatch(setSlideBackgroundImage({ slideId, imageUrl }));
    }

    function changeColor(color: string) {
        setShowGradient(false);
        dispatch(setSlideBackgroundColor({ slideId, color }));
    }

    function toggleGradient() {
        if (!gradient) changeGradient({});
        setShowGradient(!editing);
    }

    function clearBackground() {
        setShowGradient(false);
        dispatch(clearSlideBackground({ slideId }));
    }

    function changeGradientColor(index: number, color: string) {
        changeGradient({ colors: colors.map((item, colorIndex) => (colorIndex === index ? color : item)) });
    }

    function changeAngle(angle: number) {
        changeGradient({ angle, axis: rotateAxis(axis, angle) });
    }

    function previewAxis(next: GradientAxis | null) {
        onPreview(next && gradient ? { ...gradient, axis: next } : null);
    }

    function commitAxis(next: GradientAxis) {
        changeGradient({ axis: next, angle: axisAngle(next) });
    }

    return {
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
    };
}
