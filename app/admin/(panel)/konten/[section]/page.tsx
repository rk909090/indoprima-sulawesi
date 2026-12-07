import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { SECTIONS, mergeSection, type SectionKey } from '@/lib/content';
import ContentForm from '@/components/admin/ContentForm';
import Icon from '@/components/admin/Icon';
import { ConfirmButton } from '@/components/admin/ui';
import { resetContent } from '../../../actions';

const VIEW: Record<string, string> = { business: '/', home: '/', plafon: '/plafon-pvc', footer: '/' };

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: SECTIONS.find((s) => s.key === section)?.title || 'Konten' };
}

export default async function KontenSection({ params }: { params: Promise<{ section: string }> }) {
  const user = await requireUser();
  const { section } = await params;
  const def = SECTIONS.find((s) => s.key === section);
  if (!def) notFound();
  const row = await one<{ v: string; updated_at: Date }>('SELECT v, updated_at FROM settings WHERE k = ?', [def.key]);
  let stored: unknown = null;
  try { stored = row ? JSON.parse(row.v) : null; } catch {}
  const initial = mergeSection(def.key as SectionKey, stored) as unknown as Record<string, unknown>;

  return (
    <>
      <Link href="/admin/konten" className="adm-back"><Icon name="back" size={16} />Kembali ke Konten Website</Link>
      <div className="adm-ph">
        <div><h1>{def.title}</h1><p>{def.description}</p></div>
        <div className="adm-ph-actions">
          <a href={VIEW[def.key]} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost"><Icon name="external" size={16} />Lihat halaman</a>
          {row && user.role === 'admin' && (
            <ConfirmButton action={resetContent} fields={{ section: def.key }} label="Kembalikan isi awal" icon="back" className="adm-btn adm-btn-ghost" confirmLabel="Ya, kembalikan" title="Kembalikan ke isi awal?"
              message="Semua perubahan di bagian ini akan dibuang dan diganti dengan isi awal website. Tindakan ini tidak bisa dibatalkan." />
          )}
        </div>
      </div>
      <div className="adm-callout info" style={{ marginBottom: 18 }}>
        <Icon name="sparkle" />
        <span>Klik <b>Simpan perubahan</b> di bagian bawah setelah selesai mengedit. Perubahan langsung tampil di website.</span>
      </div>
      {/* key: muat ulang isi formulir setelah disimpan/dikembalikan ke isi awal */}
      <ContentForm key={row ? new Date(row.updated_at).getTime() + ':' + row.v.length : 'default'} section={def} initial={initial} />
    </>
  );
}
