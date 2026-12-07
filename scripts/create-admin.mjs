/**
 * Membuat (atau mereset kata sandi) akun admin dashboard.
 * Pemakaian:  node --env-file=.env.local scripts/create-admin.mjs <email> "<Nama>"
 * Kata sandi acak ditulis ke admin-login.txt (di-ignore git) — tidak dicetak ke layar.
 */
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const [email, name = 'Admin'] = process.argv.slice(2);
if (!email || !email.includes('@')) {
  console.error('Pemakaian: node --env-file=.env.local scripts/create-admin.mjs <email> "<Nama>"');
  process.exit(1);
}
const password = randomBytes(12).toString('base64url');
const c = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
});
const hash = await bcrypt.hash(password, 11);
const [r] = await c.query(
  "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin') ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'",
  [name, email.toLowerCase(), hash],
);
await c.end();
writeFileSync('admin-login.txt', `Dashboard: https://indoprimasulawesi.com/admin\nEmail: ${email.toLowerCase()}\nKata sandi: ${password}\n\nSegera ganti kata sandi di menu "Akun Saya" setelah masuk, lalu hapus file ini.\n`);
console.log(r.affectedRows === 1 ? 'Akun admin dibuat.' : 'Kata sandi akun admin direset.', 'Detail login ada di admin-login.txt');
