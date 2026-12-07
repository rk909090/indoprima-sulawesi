import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { exec, one } from './db';

export const SESSION_COOKIE = 'ip_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

export type User = { id: number; name: string; email: string; role: 'admin' | 'staf' };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET belum diatur (minimal 32 karakter).');
  return s;
}

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const sign = (data: string) => createHmac('sha256', secret()).update(data).digest('base64url');

function makeToken(uid: number) {
  const data = b64(JSON.stringify({ uid, exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  return `${data}.${sign(data)}`;
}

function readToken(token: string | undefined): number | null {
  if (!token) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const got = Buffer.from(sig);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(data, 'base64url').toString());
    if (typeof uid !== 'number' || typeof exp !== 'number' || exp < Date.now() / 1000) return null;
    return uid;
  } catch {
    return null;
  }
}

export async function getUser(): Promise<User | null> {
  const uid = readToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  return one<User>('SELECT id, name, email, role FROM users WHERE id = ?', [uid]);
}

/** Wajib login. Dipanggil di layout dashboard DAN di setiap server action. */
export async function requireUser(): Promise<User> {
  const u = await getUser();
  if (!u) redirect('/admin/login');
  return u;
}

export async function requireAdmin(): Promise<User> {
  const u = await requireUser();
  if (u.role !== 'admin') redirect('/admin?pesan=' + encodeURIComponent('Hanya admin yang bisa membuka halaman itu.'));
  return u;
}

export async function startSession(uid: number) {
  const secure = process.env.NODE_ENV === 'production';
  (await cookies()).set(SESSION_COOKIE, makeToken(uid), { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: MAX_AGE });
  await exec('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [uid]);
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

/* ---------- Pembatas percobaan (per IP, di memori) ---------- */
const g = globalThis as typeof globalThis & { __ipRate?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.__ipRate ??= new Map<string, number[]>());

export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim();
}

/** true bila masih boleh; false bila melebihi `limit` dalam `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return true;
}
