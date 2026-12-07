'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { exec, one, rows } from '@/lib/db';
import { checkPassword, clientIp, endSession, hashPassword, rateLimit, requireAdmin, requireUser, startSession } from '@/lib/auth';
import { invalidateSiteCache } from '@/lib/data';
import { DEFAULT_CONTENT, SECTIONS, type FieldDef, type SectionKey } from '@/lib/content';
import { slugify } from '@/lib/seed';
import { LEAD_STATUSES } from '@/lib/types';
import type { ActionResult } from '@/components/admin/ui';

const ok = (message: string): ActionResult => ({ ok: true, message, at: Date.now() });
const fail = (message: string): ActionResult => ({ ok: false, message, at: Date.now() });
const s = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? '').trim().slice(0, max);
const go = (path: string, pesan: string) => redirect(`${path}${path.includes('?') ? '&' : '?'}pesan=${encodeURIComponent(pesan)}`);

function refreshAll() {
  invalidateSiteCache();
  revalidatePath('/', 'layout');
}

/* ================= Login ================= */

export async function login(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const email = s(fd, 'email', 190).toLowerCase();
  const password = String(fd.get('password') ?? '');
  const ip = await clientIp();
  if (!rateLimit('login:' + ip, 10, 15 * 60_000)) return fail('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  if (!email || !password) return fail('Isi email dan kata sandi.');
  let user: { id: number; password_hash: string } | null = null;
  try {
    user = await one<{ id: number; password_hash: string }>('SELECT id, password_hash FROM users WHERE email = ?', [email]);
  } catch (e) {
    console.error('[login]', (e as Error).message);
    return fail('Database tidak bisa dihubungi. Coba lagi sebentar.');
  }
  if (!user || !(await checkPassword(password, user.password_hash))) return fail('Email atau kata sandi salah.');
  await startSession(user.id);
  redirect('/admin');
}

export async function logout() {
  await endSession();
  redirect('/admin/login');
}

/* ================= Konten website ================= */

function cleanValue(f: FieldDef, v: unknown): unknown {
  switch (f.type) {
    case 'heading':
      return undefined;
    case 'tags':
    case 'days':
      return Array.isArray(v) ? v.map((x) => String(x).trim().slice(0, 300)).filter(Boolean).slice(0, 60) : [];
    case 'list':
      if (!Array.isArray(v)) return [];
      return v.slice(0, 60).map((item) => {
        const o: Record<string, unknown> = {};
        for (const sub of f.fields) {
          const cv = cleanValue(sub, (item as Record<string, unknown>)?.[sub.key]);
          if (cv !== undefined) o[sub.key] = cv;
        }
        return o;
      });
    case 'select':
      return f.options.some((o) => o.value === v) ? v : f.options[0]?.value ?? '';
    default:
      return typeof v === 'string' ? v.trim().slice(0, 5000) : '';
  }
}

export async function saveContent(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireUser();
  const key = s(fd, 'section', 40) as SectionKey;
  const section = SECTIONS.find((x) => x.key === key);
  if (!section) return fail('Bagian konten tidak dikenal.');
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(String(fd.get('data') || '{}'));
  } catch {
    return fail('Data tidak valid.');
  }
  const out: Record<string, unknown> = {};
  for (const f of section.fields) {
    const v = cleanValue(f, data[f.key]);
    if (v !== undefined) out[f.key] = v;
  }
  if (key === 'business') {
    const wa = String(out.waNumber || '').replace(/\D/g, '');
    if (!/^62\d{8,13}$/.test(wa)) return fail('Nomor WhatsApp tujuan harus diawali 62, mis. 6282226897783.');
    out.waNumber = wa;
  }
  // Kolom yang dikosongkan untuk teks wajib dikembalikan ke default agar halaman tidak kosong.
  const def = DEFAULT_CONTENT[key] as Record<string, unknown>;
  for (const k of ['name', 'seoTitle', 'title'] as const) if (k in def && !out[k]) out[k] = def[k];
  await exec('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [key, JSON.stringify(out)]);
  refreshAll();
  return ok(`${section.title} berhasil disimpan. Perubahan sudah tampil di website.`);
}

export async function resetContent(fd: FormData) {
  await requireAdmin();
  const key = s(fd, 'section', 40) as SectionKey;
  if (!SECTIONS.some((x) => x.key === key)) return;
  await exec('DELETE FROM settings WHERE k = ?', [key]);
  refreshAll();
  go(`/admin/konten/${key}`, 'Konten dikembalikan ke isi awal.');
}

/* ================= Produk ================= */

async function uniqueSlug(base: string, table: 'products' | 'categories', excludeId?: number) {
  const root = slugify(base) || 'produk';
  let slug = root;
  for (let i = 2; i < 200; i++) {
    const hit = await one<{ id: number }>(`SELECT id FROM ${table} WHERE slug = ?${excludeId ? ' AND id <> ?' : ''}`, excludeId ? [slug, excludeId] : [slug]);
    if (!hit) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveProduct(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const name = s(fd, 'name', 160);
  const categoryId = Number(fd.get('category_id')) || 0;
  if (name.length < 2) return fail('Nama produk wajib diisi.');
  if (!(await one('SELECT id FROM categories WHERE id = ?', [categoryId]))) return fail('Pilih kategori produk.');
  let specs: { label: string; value: string }[] = [];
  try {
    const raw = JSON.parse(String(fd.get('specs') || '[]'));
    if (Array.isArray(raw)) specs = raw.map((x) => ({ label: String(x?.label ?? '').trim().slice(0, 80), value: String(x?.value ?? '').trim().slice(0, 300) })).filter((x) => x.label && x.value).slice(0, 30);
  } catch {}
  const wantedSlug = s(fd, 'slug', 150);
  const slug = await uniqueSlug(wantedSlug || name, 'products', id || undefined);
  const vals = [
    categoryId, slug, name, s(fd, 'subtitle', 255) || null, s(fd, 'variant', 80) || null, s(fd, 'tag', 80) || null, s(fd, 'badge', 30) || null,
    s(fd, 'image', 500) || null, fd.get('image_contain') ? 1 : 0, s(fd, 'description', 5000) || null, JSON.stringify(specs), fd.get('is_active') ? 1 : 0,
  ];
  if (id) {
    const r = await exec(
      'UPDATE products SET category_id=?, slug=?, name=?, subtitle=?, variant=?, tag=?, badge=?, image=?, image_contain=?, description=?, specs=?, is_active=? WHERE id=?',
      [...vals, id],
    );
    if (!r.affectedRows) return fail('Produk tidak ditemukan.');
    refreshAll();
    return ok('Produk tersimpan.' + (wantedSlug && wantedSlug !== slug ? ` Alamat halaman disesuaikan menjadi /produk/${slug}.` : ''));
  }
  const max = await one<{ m: number | null }>('SELECT MAX(sort) m FROM products WHERE category_id = ?', [categoryId]);
  await exec(
    'INSERT INTO products (category_id, slug, name, subtitle, variant, tag, badge, image, image_contain, description, specs, is_active, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
    [...vals, (max?.m || 0) + 1],
  );
  refreshAll();
  go('/admin/produk?kategori=' + categoryId, `Produk “${name}” berhasil ditambahkan.`);
  return null;
}

export async function deleteProduct(fd: FormData) {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const p = await one<{ name: string }>('SELECT name FROM products WHERE id = ?', [id]);
  await exec('DELETE FROM products WHERE id = ?', [id]);
  refreshAll();
  go('/admin/produk', p ? `Produk “${p.name}” dihapus.` : 'Produk dihapus.');
}

export async function toggleProduct(fd: FormData) {
  await requireUser();
  await exec('UPDATE products SET is_active = 1 - is_active WHERE id = ?', [Number(fd.get('id')) || 0]);
  refreshAll();
}

export async function moveProduct(fd: FormData) {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const dir = s(fd, 'dir', 4) === 'up' ? 'up' : 'down';
  const p = await one<{ id: number; category_id: number; sort: number }>('SELECT id, category_id, sort FROM products WHERE id = ?', [id]);
  if (!p) return;
  const list = await rows<{ id: number }>('SELECT id FROM products WHERE category_id = ? ORDER BY sort, id', [p.category_id]);
  const i = list.findIndex((x) => x.id === id);
  const j = dir === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  for (const [k, x] of list.entries()) await exec('UPDATE products SET sort = ? WHERE id = ?', [k + 1, x.id]);
  refreshAll();
}

/* ================= Kategori ================= */

export async function saveCategory(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const title = s(fd, 'title', 160);
  const navLabel = s(fd, 'nav_label', 80) || title;
  if (title.length < 2) return fail('Nama kategori wajib diisi.');
  const vals = [navLabel, title, s(fd, 'note', 1000) || null, s(fd, 'more_url', 255) || null, s(fd, 'more_label', 120) || null, fd.get('is_active') ? 1 : 0];
  if (id) {
    await exec('UPDATE categories SET nav_label=?, title=?, note=?, more_url=?, more_label=?, is_active=? WHERE id=?', [...vals, id]);
    refreshAll();
    return ok('Kategori tersimpan.');
  }
  const slug = await uniqueSlug(s(fd, 'slug', 80) || navLabel, 'categories');
  const max = await one<{ m: number | null }>('SELECT MAX(sort) m FROM categories');
  await exec('INSERT INTO categories (slug, nav_label, title, note, more_url, more_label, is_active, sort) VALUES (?,?,?,?,?,?,?,?)', [slug, ...vals, (max?.m || 0) + 1]);
  refreshAll();
  go('/admin/kategori', `Kategori “${title}” ditambahkan.`);
  return null;
}

export async function deleteCategory(fd: FormData) {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const n = await one<{ n: number }>('SELECT COUNT(*) n FROM products WHERE category_id = ?', [id]);
  if (Number(n?.n) > 0) redirect('/admin/kategori?galat=' + encodeURIComponent('Kategori masih berisi produk. Pindahkan atau hapus produknya dulu.'));
  await exec('DELETE FROM categories WHERE id = ?', [id]);
  refreshAll();
  go('/admin/kategori', 'Kategori dihapus.');
}

export async function moveCategory(fd: FormData) {
  await requireUser();
  const id = Number(fd.get('id')) || 0;
  const dir = s(fd, 'dir', 4) === 'up' ? 'up' : 'down';
  const list = await rows<{ id: number }>('SELECT id FROM categories ORDER BY sort, id');
  const i = list.findIndex((x) => x.id === id);
  const j = dir === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  for (const [k, x] of list.entries()) await exec('UPDATE categories SET sort = ? WHERE id = ?', [k + 1, x.id]);
  refreshAll();
}

/* ================= Leads ================= */

export async function updateLeadStatus(fd: FormData) {
  await requireUser();
  const status = s(fd, 'status', 20);
  if (!LEAD_STATUSES.some((x) => x.value === status)) return;
  await exec('UPDATE leads SET status = ? WHERE id = ?', [status, Number(fd.get('id')) || 0]);
  revalidatePath('/admin', 'layout');
}

export async function saveLeadNotes(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireUser();
  const status = s(fd, 'status', 20);
  if (!LEAD_STATUSES.some((x) => x.value === status)) return fail('Status tidak valid.');
  await exec('UPDATE leads SET status = ?, notes = ? WHERE id = ?', [status, s(fd, 'notes', 5000) || null, Number(fd.get('id')) || 0]);
  revalidatePath('/admin', 'layout');
  return ok('Catatan & status lead tersimpan.');
}

export async function deleteLead(fd: FormData) {
  await requireUser();
  await exec('DELETE FROM leads WHERE id = ?', [Number(fd.get('id')) || 0]);
  revalidatePath('/admin', 'layout');
  go('/admin/leads', 'Lead dihapus.');
}

/* ================= Media ================= */

export async function deleteMedia(fd: FormData) {
  await requireUser();
  await exec('DELETE FROM media WHERE id = ?', [Number(fd.get('id')) || 0]);
  revalidatePath('/admin/media');
  go('/admin/media', 'Gambar dihapus.');
}

/* ================= Pengguna ================= */

export async function createUser(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const name = s(fd, 'name', 120);
  const email = s(fd, 'email', 190).toLowerCase();
  const password = String(fd.get('password') ?? '');
  const role = s(fd, 'role', 10) === 'staf' ? 'staf' : 'admin';
  if (name.length < 2) return fail('Nama wajib diisi.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Format email belum benar.');
  if (password.length < 8) return fail('Kata sandi minimal 8 karakter.');
  if (await one('SELECT id FROM users WHERE email = ?', [email])) return fail('Email ini sudah terdaftar.');
  await exec('INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)', [name, email, await hashPassword(password), role]);
  revalidatePath('/admin/pengguna');
  return ok(`Pengguna ${name} ditambahkan.`);
}

export async function deleteUser(fd: FormData) {
  const me = await requireAdmin();
  const id = Number(fd.get('id')) || 0;
  if (id === me.id) redirect('/admin/pengguna?galat=' + encodeURIComponent('Anda tidak bisa menghapus akun sendiri.'));
  await exec('DELETE FROM users WHERE id = ?', [id]);
  revalidatePath('/admin/pengguna');
  go('/admin/pengguna', 'Pengguna dihapus.');
}

export async function updateAccount(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const name = s(fd, 'name', 120);
  const current = String(fd.get('current') ?? '');
  const next = String(fd.get('next') ?? '');
  if (name.length < 2) return fail('Nama wajib diisi.');
  if (next) {
    if (next.length < 8) return fail('Kata sandi baru minimal 8 karakter.');
    if (next !== String(fd.get('confirm') ?? '')) return fail('Konfirmasi kata sandi baru tidak sama.');
    const u = await one<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', [me.id]);
    if (!u || !(await checkPassword(current, u.password_hash))) return fail('Kata sandi saat ini salah.');
    await exec('UPDATE users SET name = ?, password_hash = ? WHERE id = ?', [name, await hashPassword(next), me.id]);
    revalidatePath('/admin', 'layout');
    return ok('Nama & kata sandi diperbarui.');
  }
  await exec('UPDATE users SET name = ? WHERE id = ?', [name, me.id]);
  revalidatePath('/admin', 'layout');
  return ok('Nama diperbarui.');
}
