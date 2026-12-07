'use client';

import { useRef, useTransition } from 'react';
import { LEAD_STATUSES } from '@/lib/types';
import { updateLeadStatus } from '@/app/admin/actions';
import { toast } from './ui';

const TONE: Record<string, string> = { blue: '#2554C7', amber: '#8A5300', violet: '#6D3FD9', green: '#0E7A3F', gray: '#475569' };
const BG: Record<string, string> = { blue: '#EAF1FF', amber: '#FFF4DF', violet: '#F1ECFF', green: '#E5F6EC', gray: '#F1F3F7' };

/** Ganti status lead langsung dari tabel (tersimpan otomatis). */
export default function StatusSelect({ id, value }: { id: number; value: string }) {
  const [pending, start] = useTransition();
  const ref = useRef<HTMLSelectElement>(null);
  const tone = LEAD_STATUSES.find((s) => s.value === value)?.tone || 'blue';
  return (
    <select
      ref={ref}
      aria-label="Status lead"
      defaultValue={value}
      disabled={pending}
      className="adm-select"
      style={{ minHeight: 36, padding: '6px 34px 6px 12px', fontSize: 13.5, fontWeight: 700, borderRadius: 999, width: 'auto', color: TONE[tone], backgroundColor: BG[tone], borderColor: 'transparent', backgroundPosition: 'right 10px center' }}
      onChange={(e) => {
        const fd = new FormData();
        fd.set('id', String(id));
        fd.set('status', e.target.value);
        const label = LEAD_STATUSES.find((s) => s.value === e.target.value)?.label;
        start(async () => {
          await updateLeadStatus(fd);
          toast(`Status diubah menjadi “${label}”`);
        });
      }}
    >
      {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
}
