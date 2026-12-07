import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { mediaUrl } from '@/lib/media';
import { fmtDate } from '@/lib/admin-format';
import MediaUploader, { CopyButton } from '@/components/admin/MediaUploader';
import { ConfirmButton } from '@/components/admin/ui';
import Icon from '@/components/admin/Icon';
import { deleteMedia } from '../../actions';

export const metadata = { title: 'Galeri Gambar' };

export default async function MediaPage() {
  await requireUser();
  const list = await rows<{ id: number; filename: string; mime: string; size: number; width: number | null; height: number | null; created_at: Date }>(
    'SELECT id, filename, mime, size, width, height, created_at FROM media ORDER BY id DESC',
  );
  const total = list.reduce((a, m) => a + m.size, 0);
  return (
    <>
      <div className="adm-ph">
        <div><h1>Galeri Gambar</h1><p>Unggah foto produk, foto proyek atau banner di sini. Gambar juga bisa diunggah langsung dari form produk & konten.</p></div>
      </div>
      <section className="adm-card adm-card-pad" style={{ marginBottom: 18 }}>
        <MediaUploader />
        <p className="adm-help" style={{ margin: '12px 0 0' }}>Tips: pakai foto terang dan tajam, minimal lebar 800 piksel. Gambar besar otomatis diperkecil ke 1600 piksel agar website tetap cepat.</p>
      </section>
      <section className="adm-card">
        <div className="adm-card-head"><h2>Unggahan ({list.length})</h2><span className="adm-small adm-muted">{(total / 1024 / 1024).toFixed(1)} MB</span></div>
        {list.length === 0 ? (
          <div className="adm-empty"><span className="adm-empty-icon"><Icon name="image" size={28} /></span><h3>Belum ada gambar yang diunggah</h3><p>Gambar bawaan website tetap bisa dipilih dari form produk & konten.</p></div>
        ) : (
          <div className="adm-media-grid" style={{ padding: 18, gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))' }}>
            {list.map((m) => {
              const url = mediaUrl(m.id, m.filename, m.mime);
              return (
                <div key={m.id} className="adm-card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
                  <a href={url} target="_blank" rel="noopener" style={{ display: 'block', aspectRatio: '4/3', background: '#F1F3F7' }}><img src={url} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></a>
                  <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <b className="adm-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={m.filename}>{m.filename}</b>
                    <span className="adm-small adm-muted">{m.width && m.height ? `${m.width}×${m.height} · ` : ''}{Math.round(m.size / 1024)} KB · {fmtDate(m.created_at)}</span>
                    <div className="adm-row" style={{ gap: 6 }}>
                      <CopyButton text={url} />
                      <ConfirmButton action={deleteMedia} fields={{ id: m.id }} label="Hapus gambar" iconOnly className="adm-btn adm-btn-danger adm-btn-icon" title="Hapus gambar?"
                        message="Gambar akan dihapus permanen. Jika gambar ini dipakai di produk atau konten, gambarnya akan hilang dari website." />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
