import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(BACKEND_ROOT, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// Generate an ephemeral fallback ONLY in local development if SESSION_SECRET is unset
// so developers aren't blocked, while requiring a real secret in production.
let sessionSecret = process.env.SESSION_SECRET || '';
if (!sessionSecret || sessionSecret.includes('replace-with')) {
  if (isProduction) {
    throw new Error('SESSION_SECRET must be set to a strong random value in production.');
  }
  sessionSecret = crypto.randomBytes(32).toString('hex');
  console.warn(
    '[env] Warning: SESSION_SECRET not configured in .env. Using an ephemeral secret for this local run.'
  );
}

const rawOrigins = process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173';
const corsOrigins = [
  ...new Set([
    ...rawOrigins
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    ...(process.env.RENDER_EXTERNAL_URL
      ? [process.env.RENDER_EXTERNAL_URL.replace(/\/+$/, '')]
      : []),
  ]),
];

const resolveBackendPath = (targetPath, fallback) => {
  const chosen = targetPath || fallback;
  return path.isAbsolute(chosen) ? chosen : path.resolve(BACKEND_ROOT, chosen);
};

export const env = {
  backendRoot: BACKEND_ROOT,
  frontendDistDir: path.resolve(BACKEND_ROOT, '../frontend/dist'),
  serveFrontend: process.env.SERVE_FRONTEND === 'true',
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 4000,
  corsOrigins,
  sessionSecret,
  sessionTtlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS) || 24),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isProduction,
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  dbPath: resolveBackendPath(process.env.DB_PATH, './data/birthday.sqlite'),
  uploadsDir: resolveBackendPath(process.env.UPLOADS_DIR, './uploads'),
  storageProvider: process.env.STORAGE_PROVIDER || 'local',
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || `http://localhost:${Number(process.env.PORT) || 4000}`).replace(/\/+$/, ''),
};
