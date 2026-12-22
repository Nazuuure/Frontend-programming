import { z } from 'zod';
import { uniqueIds } from '../functions/uniqueIds.js';

const IdSchema = z.string().min(1);
export const NameSchema = z.string().trim().min(1).max(200);
const ColorSchema = z.string().regex(/^(#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]+)$/i);
const ImageSourceSchema = z
    .string()
    .min(1)
    .regex(/^[^"\r\n]+$/);
const PointSchema = z.object({ x: z.number(), y: z.number() });
const AxisSchema = z.object({ start: PointSchema, end: PointSchema });
const GradientSchema = z.object({
    type: z.literal('gradient'),
    colors: z.array(ColorSchema).min(2),
    gradientType: z.enum(['linear', 'radial']).optional(),
    angle: z.number().optional(),
    axis: AxisSchema.optional(),
});

export const BackgroundSchema = z.union([
    z.object({ type: z.literal('none') }),
    z.object({ type: z.literal('color'), color: ColorSchema }),
    z.object({ type: z.literal('image'), url: ImageSourceSchema }),
    z.object({ type: z.literal('image'), src: ImageSourceSchema }),
    GradientSchema,
]);

const ObjectSchema = PointSchema.extend({
    id: IdSchema,
    width: z.number().positive(),
    height: z.number().positive(),
});

const TextSchema = ObjectSchema.extend({
    type: z.literal('text'),
    content: z.string(),
    fontFamily: z.string().min(1),
    fontSize: z.number().positive(),
    fontColor: ColorSchema,
});

const ImageSchema = ObjectSchema.extend({
    type: z.literal('image'),
    imageUrl: ImageSourceSchema,
});

export const SlideObjectSchema = z.discriminatedUnion('type', [TextSchema, ImageSchema]);

export const SlideSchema = z.object({
    id: IdSchema,
    name: z.string().optional(),
    background: BackgroundSchema.optional(),
    objects: z.array(SlideObjectSchema).refine(uniqueIds),
});

export const PresentationSchema = z.object({
    id: IdSchema,
    name: NameSchema,
    slides: z.array(SlideSchema).refine(uniqueIds),
});

export const PresentationInfoSchema = z.object({
    id: z.uuid(),
    name: NameSchema,
    updated_at: z.iso.datetime(),
    thumbnail: z.string().nullable(),
    slide_count: z.number().int().nonnegative(),
});

export const PresentationRecordSchema = PresentationInfoSchema.extend({ data: z.string() });

export type Point = z.infer<typeof PointSchema>;
export type GradientAxis = z.infer<typeof AxisSchema>;
export type GradientBackground = z.infer<typeof GradientSchema>;
export type Background = z.infer<typeof BackgroundSchema>;
export type TextObject = z.infer<typeof TextSchema>;
export type ImageObject = z.infer<typeof ImageSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
export type PresentationInfo = z.infer<typeof PresentationInfoSchema>;
