import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dev } from '$app/environment';
import { findUserById, toPublicUser } from '$lib/server/db';

const SESSION_COOKIE = 'pmnf_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const AUTH_SECRET = process.env.AUTH_SECRET ?? 'pmnf-dev-secret-change-me';

const b64url = (value: string | Buffer) =>
    Buffer.from(value)
        .toString('base64')
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replaceAll('=', '');

const fromB64url = (value: string) => {
    const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
    const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    return Buffer.from(normalized + padding, 'base64').toString('utf8');
};

export const hashPassword = (password: string): string => {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
};

export const verifyPassword = (password: string, storedHash: string): boolean => {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) return false;
    const candidate = scryptSync(password, salt, 64);
    const original = Buffer.from(hash, 'hex');
    if (candidate.length !== original.length) return false;
    return timingSafeEqual(candidate, original);
};

export const issueSessionToken = (userId: string): string => {
    const payload = {
        sub: userId,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
    };

    const payloadEncoded = b64url(JSON.stringify(payload));
    const signature = b64url(createHmac('sha256', AUTH_SECRET).update(payloadEncoded).digest());
    return `${payloadEncoded}.${signature}`;
};

export const verifySessionToken = (token: string): { sub: string; exp: number } | null => {
    const [payloadEncoded, signature] = token.split('.');
    if (!payloadEncoded || !signature) return null;

    const expected = b64url(createHmac('sha256', AUTH_SECRET).update(payloadEncoded).digest());
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

    try {
        const payload = JSON.parse(fromB64url(payloadEncoded)) as { sub: string; exp: number };
        if (!payload.sub || !payload.exp) return null;
        if (payload.exp < Math.floor(Date.now() / 1000)) return null;
        return payload;
    } catch {
        return null;
    }
};

export const setSessionCookie = (cookies: import('@sveltejs/kit').Cookies, userId: string) => {
    cookies.set(SESSION_COOKIE, issueSessionToken(userId), {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: !dev,
        maxAge: SESSION_TTL_SECONDS
    });
};

export const clearSessionCookie = (cookies: import('@sveltejs/kit').Cookies) => {
    cookies.delete(SESSION_COOKIE, { path: '/' });
};

export const getSessionCookieName = () => SESSION_COOKIE;

export const resolveUserFromToken = async (token: string | undefined) => {
    if (!token) return null;
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const user = await findUserById(payload.sub);
    if (!user) return null;
    return toPublicUser(user);
};
