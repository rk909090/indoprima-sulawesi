import { requireAdmin } from '@/lib/auth';
import { rows } from '@/lib/db';
import { fmtAgo } from '@/lib/admin-format';
import { ActionForm, ConfirmButton, SubmitButton } from '@/components/admin/ui';
import { createUser, deleteUser } from '../../actions';

export const metadata = { title: 'Pengguna' };

export default async function UsersPage() {
  const me = await requireAdmin();
  const users = await rows<{ id: number; name: string; email: string; role: string; last_login_at: Date | null; created_at: Date }>('SELECT id, name, email, role, last_login_at, created_at FROM users ORDER BY id');
  return (
    <>
      <div className="adm-ph"><div><h1>Pengguna</h1><p>Orang yang boleh masuk ke dashboard. <b>Admin</b> bisa mengatur semuanya; <b>Staf</b> bisa mengelola leads, produk dan konten, tapi tidak bisa mengatur pengguna.</p></div></div>
      <div className="adm-grid adm-grid-main" style={{ alignItems: 'start' }}>
        <section className="adm-card">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Nama</th><th>Peran</th><th className="adm-hide-sm">Terakhir masuk</th><th className="num">Aksi</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><span className="adm-strong" style={{ display: 'block' }}>{u.name}{u.id === me.id && <span className="adm-badge plain t-blue" style={{ marginLeft: 8 }}>Anda</span>}</span><span className="adm-small adm-muted">{u.email}</span></td>
                    <td><span className={'adm-badge ' + (u.role === 'admin' ? 't-violet' : 't-gray')}>{u.role === 'admin' ? 'Admin' : 'Staf'}</span></td>
                    <td className="adm-hide-sm adm-small adm-muted">{u.last_login_at ? fmtAgo(u.last_login_at) : 'Belum pernah'}</td>
                    <td className="num">{u.id !== me.id && <ConfirmButton action={deleteUser} fields={{ id: u.id }} label="Hapus" title="Hapus pengguna?" message={<><b>{u.name}</b> tidak akan bisa masuk ke dashboard lagi.</>} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="adm-card adm-card-pad">
          <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>Tambah pengguna</h2>
          <ActionForm action={createUser} className="adm-form" resetOnSuccess>
            <div className="adm-field"><label>Nama</label><input name="name" className="adm-input" required maxLength={120} /></div>
            <div className="adm-field"><label>Email (untuk masuk)</label><input name="email" type="email" className="adm-input" required maxLength={190} autoComplete="off" /></div>
            <div className="adm-field"><label>Kata sandi awal</label><input name="password" type="text" className="adm-input" required minLength={8} autoComplete="new-password" /><span className="adm-help">Minimal 8 karakter. Minta pengguna menggantinya di menu Akun Saya.</span></div>
            <div className="adm-field"><label>Peran</label><select name="role" className="adm-select" defaultValue="staf"><option value="staf">Staf</option><option value="admin">Admin</option></select></div>
            <SubmitButton>Tambah pengguna</SubmitButton>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
