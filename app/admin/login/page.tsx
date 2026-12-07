import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Masuk' };

export default async function LoginPage() {
  const user = await getUser().catch(() => null);
  if (user) redirect('/admin');
  return (
    <div className="adm-login">
      <div className="adm-login-art">
        <div className="adm-row" style={{ position: 'relative', zIndex: 1 }}>
          <div className="adm-logo-mark">IP</div>
          <div><b style={{ fontSize: 18 }}>INDOPRIMA</b><div style={{ opacity: 0.75, fontSize: 14 }}>Dashboard pengelola website</div></div>
        </div>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 460 }}>
          <h1 style={{ fontSize: 38, lineHeight: 1.15, fontWeight: 800 }}>Kelola website & pantau calon pembeli dari satu tempat.</h1>
          <ul style={{ listStyle: 'none', padding: 0, margin: '24px 0 0', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 16, opacity: 0.9 }}>
            <li>✓ Lihat siapa yang klik WhatsApp dan produk apa yang ditanyakan</li>
            <li>✓ Tambah & ubah produk lengkap dengan foto</li>
            <li>✓ Ganti teks, gambar, nomor WA dan jam buka tanpa coding</li>
          </ul>
        </div>
        <small style={{ position: 'relative', zIndex: 1, opacity: 0.6 }}>indoprimasulawesi.com</small>
      </div>
      <div className="adm-login-box">
        <div className="adm-login-card">
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 800 }}>Selamat datang 👋</h2>
            <p className="adm-muted" style={{ margin: '6px 0 0' }}>Masuk dengan email & kata sandi akun admin Anda.</p>
          </div>
          <LoginForm />
          <p className="adm-help">Lupa kata sandi? Minta admin lain mengatur ulang dari menu Pengguna.</p>
        </div>
      </div>
    </div>
  );
}
