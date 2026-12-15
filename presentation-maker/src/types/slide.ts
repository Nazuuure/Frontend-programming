import type { ImageObject, TextObject } from './objects.js';

type Slide = {
    id: string;
    objects: SlideObject[];
    background?: Background;
};

type SlideObject = TextObject | ImageObject;

type Background = { type: 'none' } | ColorBackground | ImageBackground | GradientBackground;

type ImageBackground = {
    type: 'image';
} & (
    | {
          url: string;
      }
    | {
          src: string;
      }
);

type ColorBackground = {
    type: 'color';
    color: string;
};

export type GradientType = 'linear' | 'radial';

export type Point = { x: number; y: number };
export type GradientAxis = { start: Point; end: Point };

export type GradientBackground = {
    axis?: GradientAxis;
    type: 'gradient';
    gradientType?: GradientType;
    colors: string[];
    angle?: number;
};

export type { Background, Slide, SlideObject };
