import { requireUser } from '@/lib/auth';
import { ActionForm, SubmitButton } from '@/components/admin/ui';
import { updateAccount } from '../../actions';

export const metadata = { title: 'Akun Saya' };

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <>
      <div className="adm-ph"><div><h1>Akun Saya</h1><p>Ubah nama tampilan dan kata sandi Anda.</p></div></div>
      <section className="adm-card adm-card-pad" style={{ maxWidth: 620 }}>
        <ActionForm action={updateAccount} className="adm-form">
          <div className="adm-field"><label>Email</label><input className="adm-input" value={me.email} disabled readOnly /></div>
          <div className="adm-field"><label htmlFor="name">Nama</label><input id="name" name="name" className="adm-input" defaultValue={me.name} required maxLength={120} /></div>
          <div className="adm-section-title">Ganti kata sandi <small style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 500, color: 'var(--muted)' }}>(kosongkan jika tidak diganti)</small></div>
          <div className="adm-field"><label htmlFor="current">Kata sandi saat ini</label><input id="current" name="current" type="password" className="adm-input" autoComplete="current-password" /></div>
          <div className="adm-two">
            <div className="adm-field"><label htmlFor="next">Kata sandi baru</label><input id="next" name="next" type="password" className="adm-input" minLength={8} autoComplete="new-password" /></div>
            <div className="adm-field"><label htmlFor="confirm">Ulangi kata sandi baru</label><input id="confirm" name="confirm" type="password" className="adm-input" minLength={8} autoComplete="new-password" /></div>
          </div>
          <div><SubmitButton>Simpan</SubmitButton></div>
        </ActionForm>
      </section>
    </>
  );
}
