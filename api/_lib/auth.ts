import crypto from 'node:crypto';

export const COOKIE_NAME = 'vault_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error('AUTH_SECRET environment variable is not set. Add it in your Vercel project settings.');
  }
  return secret;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
}

export function buildSessionCookieValue(): string {
  const expires = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = `ok.${expires}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export interface CookieAttributes {
  httpOnly: boolean;
  sameSite: 'Strict' | 'Lax' | 'None';
  path: string;
  maxAge: number;
  secure: boolean;
}

export function sessionCookieAttributes(): CookieAttributes {
  const isProd = Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
    secure: isProd,
  };
}

// Minimal structural type so verifyAuth doesn't depend on any particular
// request/cookie-parsing library — see api/lib/cookies.ts for the adapter.
export interface CookieReader {
  get(name: string): { value: string } | undefined;
}

export function verifyAuth(cookieStore: CookieReader): boolean {
  const value = cookieStore.get(COOKIE_NAME)?.value;
  if (!value) return false;

  const lastDot = value.lastIndexOf('.');
  if (lastDot === -1) return false;
  const payload = value.slice(0, lastDot);
  const signature = value.slice(lastDot + 1);

  let expected: string;
  try {
    expected = sign(payload);
  } catch {
    return false;
  }

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  const parts = payload.split('.');
  if (parts.length !== 2 || parts[0] !== 'ok' || !/^\d+$/.test(parts[1])) {
    return false;
  }
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || Date.now() > expires) return false;

  return true;
}

export function checkPassword(candidate: unknown): boolean {
  const real = process.env.SITE_PASSWORD;
  if (!real) {
    throw new Error('SITE_PASSWORD environment variable is not set. Add it in your Vercel project settings.');
  }
  if (typeof candidate !== 'string' || candidate.length === 0) return false;

  // Hash both values to fixed-length 32-byte digests so timingSafeEqual
  // never leaks password length via comparison timing.
  const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const b = crypto.createHash('sha256').update(real, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}
