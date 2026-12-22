import { LoginSchema, RegisterSchema, type RegisterInput } from '../schemas/auth.js';

export function validateCredentials(email: string, password: string, passwordConfirm?: string) {
    const schema = passwordConfirm === undefined ? LoginSchema : RegisterSchema;
    const result = schema.safeParse({ email, password, passwordConfirm });
    const errors: Partial<RegisterInput> = {};

    if (!result.success) {
        for (const issue of result.error.issues) {
            const field = issue.path[0];
            if (field === 'email' || field === 'password' || field === 'passwordConfirm') {
                errors[field] = issue.message;
            }
        }
    }

    return errors;
}
