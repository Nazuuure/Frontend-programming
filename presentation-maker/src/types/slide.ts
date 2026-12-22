import type { GradientBackground } from '../schemas/presentation.js';

export type {
    Background,
    GradientAxis,
    GradientBackground,
    Point,
    Slide,
    SlideObject,
} from '../schemas/presentation.js';
export type GradientType = NonNullable<GradientBackground['gradientType']>;
