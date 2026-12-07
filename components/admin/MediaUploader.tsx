'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DropZone, uploadImage } from './MediaPicker';
import { toast } from './ui';

export default function MediaUploader() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <DropZone multiple busy={busy} onFiles={async (files) => {
      setBusy(true);
      let n = 0;
      for (const f of files) {
        try { await uploadImage(f); n++; } catch (e) { toast(`${f.name}: ${(e as Error).message}`, true); }
      }
      setBusy(false);
      if (n) { toast(`${n} gambar berhasil diunggah`); router.refresh(); }
    }} />
  );
}

export function CopyButton({ text }: { text: string }) {
  return (
    <button type="button" className="adm-btn adm-btn-ghost adm-btn-icon" title="Salin alamat gambar" aria-label="Salin alamat gambar"
      onClick={async () => { try { await navigator.clipboard.writeText(location.origin + text); toast('Alamat gambar disalin'); } catch { toast('Gagal menyalin', true); } }}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
    </button>
  );
}
