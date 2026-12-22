import type { TextObject } from '../schemas/presentation.js';

export type { TextObject, ImageObject } from '../schemas/presentation.js';
export type SizeObjectOptions = Partial<Pick<TextObject, 'width' | 'height'>>;
export type CoordinatesObjectOptions = Partial<Pick<TextObject, 'x' | 'y'>>;
export type TextStylesOptions = Partial<Pick<TextObject, 'fontFamily' | 'fontSize' | 'fontColor'>>;
export type TextObjectOptions = Partial<Omit<TextObject, 'id' | 'type'>>;
