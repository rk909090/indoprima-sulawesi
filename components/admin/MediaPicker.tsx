'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { Modal, toast } from './ui';

type Item = { url: string; filename: string; id?: number };
const MAX_SIDE = 1600;

/** Perkecil gambar di browser (maks. 1600px, WEBP) agar cepat diunggah & ringan di situs. */
async function prepare(file: File): Promise<{ blob: Blob; name: string; width: number; height: number }> {
  if (file.type === 'image/gif') return { blob: file, name: file.name, width: 0, height: 0 };
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return { blob: file, name: file.name, width: 0, height: 0 };
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  if (scale === 1 && file.size < 900 * 1024) return { blob: file, name: file.name, width: w, height: h };
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', 0.86));
  if (!blob) return { blob: file, name: file.name, width: w, height: h };
  return { blob, name: file.name.replace(/\.[a-z0-9]+$/i, '') + '.webp', width: w, height: h };
}

export async function uploadImage(file: File): Promise<{ id: number; url: string }> {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar (JPG, PNG, WEBP).');
  const { blob, name, width, height } = await prepare(file);
  const fd = new FormData();
  fd.append('file', new File([blob], name, { type: blob.type || file.type }));
  fd.append('name', name);
  fd.append('width', String(width));
  fd.append('height', String(height));
  const r = await fetch('/api/admin/media', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Gagal mengunggah gambar');
  return j;
}

export function DropZone({ onFiles, busy, multiple }: { onFiles: (f: File[]) => void; busy?: boolean; multiple?: boolean }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div
      className={'adm-drop' + (over ? ' over' : '')}
      onClick={() => input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = Array.from(e.dataTransfer.files).filter((x) => x.type.startsWith('image/')); if (f.length) onFiles(multiple ? f : f.slice(0, 1)); }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') input.current?.click(); }}
    >
      <span className="adm-empty-icon" style={{ width: 52, height: 52, borderRadius: 16 }}><Icon name="upload" size={24} /></span>
      <b>{busy ? 'Mengunggah…' : 'Klik untuk pilih gambar, atau seret ke sini'}</b>
      <span className="adm-help">JPG, PNG atau WEBP. Gambar besar otomatis diperkecil.</span>
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { const f = Array.from(e.target.files || []); if (f.length) onFiles(f); e.target.value = ''; }} />
    </div>
  );
}

export default function MediaPicker({ onPick, onClose, current }: { onPick: (url: string) => void; onClose: () => void; current?: string }) {
  const [tab, setTab] = useState<'upload' | 'galeri' | 'bawaan'>('galeri');
  const [data, setData] = useState<{ uploaded: Item[]; library: Item[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const r = await fetch('/api/admin/media', { cache: 'no-store' });
    if (r.ok) setData(await r.json());
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (data && !data.uploaded.length && tab === 'galeri') setTab('bawaan'); }, [data, tab]);

  async function onFiles(files: File[]) {
    setBusy(true);
    try {
      const r = await uploadImage(files[0]);
      toast('Gambar berhasil diunggah');
      onPick(r.url);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  }

  const list = (tab === 'galeri' ? data?.uploaded : data?.library)?.filter((x) => !q || x.filename.toLowerCase().includes(q.toLowerCase())) || [];

  return (
    <Modal title="Pilih gambar" onClose={onClose} wide>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="adm-tabs" style={{ padding: 0 }}>
          <button type="button" className={'adm-tab' + (tab === 'upload' ? ' on' : '')} onClick={() => setTab('upload')}><Icon name="upload" size={16} />Unggah baru</button>
          <button type="button" className={'adm-tab' + (tab === 'galeri' ? ' on' : '')} onClick={() => setTab('galeri')}>Unggahan saya <span>{data?.uploaded.length ?? '…'}</span></button>
          <button type="button" className={'adm-tab' + (tab === 'bawaan' ? ' on' : '')} onClick={() => setTab('bawaan')}>Gambar bawaan situs <span>{data?.library.length ?? '…'}</span></button>
        </div>
        {tab === 'upload' ? (
          <DropZone onFiles={onFiles} busy={busy} />
        ) : (
          <>
            <div className="adm-search" style={{ maxWidth: 'none' }}><Icon name="search" size={18} /><input placeholder="Cari nama file…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            {!data ? <p className="adm-muted">Memuat…</p> : list.length === 0 ? (
              <div className="adm-empty"><h3>Belum ada gambar</h3><p>Unggah gambar baru lewat tab “Unggah baru”.</p></div>
            ) : (
              <div className="adm-media-grid">
                {list.map((m) => (
                  <button key={m.url} type="button" className={'adm-media-item' + (m.url === current ? ' on' : '')} onClick={() => onPick(m.url)} title={m.filename}>
                    <img src={m.url} alt="" loading="lazy" /><small>{m.filename}</small>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}

/** Kolom gambar: pratinjau + tombol ganti/hapus. Nilai disimpan di input tersembunyi `name`. */
export function ImageField({ name, value, onChange, contain }: { name?: string; value: string; onChange: (v: string) => void; contain?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="adm-img">
      <div className={'adm-img-prev' + (contain ? ' contain' : '')}>{value ? <img src={value} alt="" /> : <Icon name="image" size={28} />}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
        <div className="adm-img-btns">
          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setOpen(true)}><Icon name="image" size={16} />{value ? 'Ganti gambar' : 'Pilih gambar'}</button>
          {value && <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => onChange('')}><Icon name="trash" size={16} />Hapus</button>}
        </div>
        {value && <span className="adm-help" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>}
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      {open && <MediaPicker current={value} onClose={() => setOpen(false)} onPick={(u) => { onChange(u); setOpen(false); }} />}
    </div>
  );
}
