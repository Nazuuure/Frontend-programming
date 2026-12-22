import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createApp } from './app.js';

const directory = join(import.meta.dirname, '..');
const envFile = join(directory, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const secret = process.env.JWT_SECRET;
if (!secret?.trim()) {
    throw new Error('Укажите JWT_SECRET в server/.env');
}

const app = createApp(join(directory, 'data.db'), secret, true);
await app.listen({ port: Number(process.env.PORT ?? 3000), host: 'localhost' });
