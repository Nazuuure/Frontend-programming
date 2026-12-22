import { z } from 'zod';

const EmailSchema = z
    .string()
    .trim()
    .max(254, 'Слишком длинная почта')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Введите почту в формате name@example.com');

export const LoginSchema = z.object({
    email: EmailSchema,
    password: z
        .string()
        .refine((value) => [...value].length >= 6, 'Введите не менее 6 символов')
        .refine(
            (value) => new TextEncoder().encode(value).length <= 72,
            'Пароль слишком длинный. Максимум 72 байта',
        ),
});

export const RegisterSchema = LoginSchema.extend({
    passwordConfirm: z.string(),
}).refine((value) => value.password === value.passwordConfirm, {
    path: ['passwordConfirm'],
    message: 'Пароли не совпадают',
});

export const UserSchema = z.object({ id: z.uuid(), email: EmailSchema });
export const SessionSchema = z.object({ token: z.string().min(1), user: UserSchema });

export type User = z.infer<typeof UserSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
