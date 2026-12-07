import 'server-only';
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';

/**
 * Koneksi MySQL (satu pool per proses).
 * Di Hostinger aplikasi terhubung ke 127.0.0.1:3306; saat pengembangan lokal pakai host remote dari .env.local.
 */
type G = typeof globalThis & { __ipPool?: Pool; __ipSchema?: Promise<void> };
const g = globalThis as G;

export function dbConfigured() {
  return Boolean(process.env.DB_NAME && process.env.DB_USER);
}

function pool(): Pool {
  if (!g.__ipPool) {
    g.__ipPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 60_000,
      connectTimeout: 8_000,
      enableKeepAlive: true,
      charset: 'utf8mb4',
      timezone: 'Z',
      dateStrings: false,
    });
    // Simpan & baca waktu dalam UTC; tampilan dikonversi ke WITA di dashboard.
    g.__ipPool.pool.on('connection', (conn) => {
      conn.query("SET time_zone = '+00:00'");
    });
  }
  return g.__ipPool;
}

export async function rows<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  const [r] = await pool().query<RowDataPacket[]>(sql, params);
  return r as unknown as T[];
}

export async function one<T>(sql: string, params: unknown[] = []): Promise<T | null> {
  const r = await rows<T>(sql, params);
  return r[0] ?? null;
}

export async function exec(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  await ensureSchema();
  const [r] = await pool().query<ResultSetHeader>(sql, params);
  return r;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (
    k VARCHAR(64) NOT NULL PRIMARY KEY,
    v MEDIUMTEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS categories (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    nav_label VARCHAR(80) NOT NULL,
    title VARCHAR(160) NOT NULL,
    note TEXT NULL,
    more_url VARCHAR(255) NULL,
    more_label VARCHAR(120) NULL,
    sort INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS products (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    category_id INT UNSIGNED NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    subtitle VARCHAR(255) NULL,
    variant VARCHAR(80) NULL,
    tag VARCHAR(80) NULL,
    badge VARCHAR(30) NULL,
    image VARCHAR(500) NULL,
    image_contain TINYINT(1) NOT NULL DEFAULT 0,
    description TEXT NULL,
    specs TEXT NULL,
    sort INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_products_cat (category_id, sort),
    CONSTRAINT fk_products_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS media (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    filename VARCHAR(200) NOT NULL,
    mime VARCHAR(60) NOT NULL,
    size INT UNSIGNED NOT NULL,
    width INT UNSIGNED NULL,
    height INT UNSIGNED NULL,
    alt VARCHAR(255) NULL,
    data MEDIUMBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS leads (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    location VARCHAR(120) NULL,
    message TEXT NULL,
    product VARCHAR(200) NULL,
    category VARCHAR(160) NULL,
    cta VARCHAR(60) NULL,
    page_url VARCHAR(500) NULL,
    source VARCHAR(20) NOT NULL DEFAULT 'whatsapp',
    status VARCHAR(20) NOT NULL DEFAULT 'baru',
    notes TEXT NULL,
    utm_source VARCHAR(120) NULL,
    utm_medium VARCHAR(120) NULL,
    utm_campaign VARCHAR(120) NULL,
    referrer VARCHAR(500) NULL,
    user_agent VARCHAR(300) NULL,
    ip VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_leads_created (created_at),
    KEY idx_leads_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

/** Buat tabel (sekali per proses) dan isi katalog awal bila masih kosong. */
export function ensureSchema(): Promise<void> {
  if (!g.__ipSchema) {
    g.__ipSchema = (async () => {
      const p = pool();
      for (const sql of SCHEMA) await p.query(sql);
      const [c] = await p.query<RowDataPacket[]>('SELECT COUNT(*) n FROM categories');
      if (Number(c[0].n) === 0) {
        const { seedCatalog } = await import('./seed');
        const conn = await p.getConnection();
        try {
          await conn.beginTransaction();
          for (const [i, cat] of seedCatalog.entries()) {
            const [r] = await conn.query<ResultSetHeader>(
              'INSERT INTO categories (slug, nav_label, title, note, more_url, more_label, sort) VALUES (?,?,?,?,?,?,?)',
              [cat.slug, cat.navLabel, cat.title, cat.note, cat.moreUrl, cat.moreLabel, i + 1],
            );
            for (const [j, pr] of cat.products.entries()) {
              await conn.query(
                'INSERT INTO products (category_id, slug, name, subtitle, variant, tag, badge, image, image_contain, description, specs, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
                [r.insertId, pr.slug, pr.name, pr.subtitle, pr.variant, pr.tag, pr.badge, pr.image, pr.imageContain ? 1 : 0, pr.description, JSON.stringify(pr.specs), j + 1],
              );
            }
          }
          await conn.commit();
        } catch (e) {
          await conn.rollback();
          throw e;
        } finally {
          conn.release();
        }
      }
    })().catch((e) => {
      g.__ipSchema = undefined; // coba lagi di permintaan berikutnya
      throw e;
    });
  }
  return g.__ipSchema;
}
