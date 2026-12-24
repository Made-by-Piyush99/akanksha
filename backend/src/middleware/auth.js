import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export const SESSION_COOKIE_NAME = 'birthday_admin_session';
export const CSRF_COOKIE_NAME = 'birthday_csrf_token';

export function hashSessionToken(rawToken) {
  return crypto
    .createHmac('sha256', env.sessionSecret)
    .update(rawToken)
    .digest('hex');
}

export async function createAdminSession(adminId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(
    Date.now() + env.sessionTtlHours * 60 * 60 * 1000
  ).toISOString();

  await db.run(
    `INSERT INTO admin_sessions (admin_id, token_hash, csrf_token, expires_at)
     VALUES (?, ?, ?, ?)`,
    [adminId, tokenHash, csrfToken, expiresAt]
  );

  // Clean up expired sessions opportunistically
  await db.run(`DELETE FROM admin_sessions WHERE expires_at <= ?`, [
    new Date().toISOString(),
  ]);

  return { rawToken, csrfToken, expiresAt };
}

export function setAuthCookies(res, { rawToken, csrfToken }) {
  const maxAgeMs = env.sessionTtlHours * 60 * 60 * 1000;
  const sameSite = env.cookieSameSite;
  const secure = sameSite === 'none' ? true : env.cookieSecure;

  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: maxAgeMs,
    path: '/',
  });
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure,
    sameSite,
    maxAge: maxAgeMs,
    path: '/',
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.clearCookie(CSRF_COOKIE_NAME, { path: '/' });
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function requireAdminAuth(req, _res, next) {
  try {
    const authHeader = req.get('authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const cookieToken = req.cookies?.[SESSION_COOKIE_NAME] || '';

    const usingBearer = Boolean(bearerToken);
    const rawToken = bearerToken || cookieToken;

    if (!rawToken) {
      throw new AppError(401, 'UNAUTHORIZED', 'Admin login is required.');
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await db.get(
      `SELECT s.id AS session_id, s.admin_id, s.csrf_token, s.expires_at, a.username
       FROM admin_sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ?`,
      [tokenHash]
    );

    if (!session) {
      throw new AppError(401, 'INVALID_SESSION', 'Session expired or invalid. Please log in again.');
    }

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await db.run('DELETE FROM admin_sessions WHERE id = ?', [session.session_id]);
      throw new AppError(401, 'SESSION_EXPIRED', 'Session expired. Please log in again.');
    }

    // Enforce CSRF check on state-changing requests authenticated via browser cookies
    const mutatingMethod = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
    if (!usingBearer && mutatingMethod) {
      const headerCsrf = req.get('x-csrf-token') || '';
      if (!safeEqual(headerCsrf, session.csrf_token)) {
        throw new AppError(403, 'CSRF_INVALID', 'Invalid or missing CSRF token.');
      }
    }

    req.admin = {
      id: session.admin_id,
      username: session.username,
      sessionId: session.session_id,
      csrfToken: session.csrf_token,
    };

    next();
  } catch (err) {
    next(err);
  }
}
