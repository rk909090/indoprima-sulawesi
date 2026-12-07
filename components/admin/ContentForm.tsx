'use client';

import { useActionState, useEffect, useId, useState } from 'react';
import Icon from './Icon';
import { ImageField } from './MediaPicker';
import { SubmitButton, toast, type ActionResult } from './ui';
import { saveContent } from '@/app/admin/actions';
import { DAYS, type FieldDef, type SectionDef } from '@/lib/content';

type Val = Record<string, unknown>;

function emptyItem(fields: FieldDef[]): Val {
  const o: Val = {};
  for (const f of fields) {
    if (f.type === 'heading') continue;
    o[f.key] = f.type === 'tags' || f.type === 'days' || f.type === 'list' ? [] : f.type === 'select' ? f.options[0]?.value ?? '' : '';
  }
  return o;
}

function Field({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  if (f.type === 'heading') return <div className="adm-section-title">{f.label}</div>;
  const label = <label htmlFor={id} className="adm-label">{f.label}</label>;
  const help = 'help' in f && f.help ? <span className="adm-help">{f.help}</span> : null;
  const str = typeof value === 'string' ? value : '';

  switch (f.type) {
    case 'textarea':
    case 'wa':
      return (
        <div className="adm-field">
          {label}
          <textarea id={id} className="adm-textarea" rows={f.type === 'wa' ? 2 : 3} value={str} onChange={(e) => onChange(e.target.value)} placeholder={'placeholder' in f ? f.placeholder : undefined} />
          {f.type === 'wa' && <span className="adm-help" style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#0E7A3F' }}><Icon name="wa" size={14} />Pesan WhatsApp otomatis</span>}
          {help}
        </div>
      );
    case 'image':
      return <div className="adm-field">{label}<ImageField value={str} onChange={(v) => onChange(v)} />{help}</div>;
    case 'select':
      return (
        <div className="adm-field">
          {label}
          <select id={id} className="adm-select" value={str} onChange={(e) => onChange(e.target.value)}>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {help}
        </div>
      );
    case 'time':
      return <div className="adm-field">{label}<input id={id} type="time" className="adm-input" value={str} onChange={(e) => onChange(e.target.value)} style={{ maxWidth: 200 }} />{help}</div>;
    case 'tags': {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="adm-field">
          {label}
          <textarea id={id} className="adm-textarea" rows={Math.min(8, Math.max(3, arr.length + 1))} value={arr.join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} placeholder={f.placeholder} onBlur={(e) => onChange(e.target.value.split('\n').map((x) => x.trim()).filter(Boolean))} />
          {help}
        </div>
      );
    }
    case 'days': {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="adm-field">
          <span className="adm-label">{f.label}</span>
          <div className="adm-days">
            {DAYS.map((d) => (
              <label key={d.value} className="adm-day">
                <input type="checkbox" checked={arr.includes(d.value)} onChange={(e) => onChange(e.target.checked ? DAYS.map((x) => x.value).filter((x) => x === d.value || arr.includes(x)) : arr.filter((x) => x !== d.value))} />
                <span>{d.label}</span>
              </label>
            ))}
          </div>
          {help}
        </div>
      );
    }
    case 'list':
      return <ListField f={f} value={Array.isArray(value) ? (value as Val[]) : []} onChange={onChange} />;
    default:
      return (
        <div className="adm-field">
          {label}
          <input id={id} className="adm-input" value={str} onChange={(e) => onChange(e.target.value)} placeholder={'placeholder' in f ? f.placeholder : undefined} />
          {help}
        </div>
      );
  }
}

function ListField({ f, value, onChange }: { f: Extract<FieldDef, { type: 'list' }>; value: Val[]; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [del, setDel] = useState<number | null>(null);
  const set = (i: number, k: string, v: unknown) => onChange(value.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const y = [...value];
    [y[i], y[j]] = [y[j], y[i]];
    onChange(y);
    setOpen(j);
  };
  return (
    <div className="adm-field">
      <span className="adm-label">{f.label} <small>({value.length})</small></span>
      {f.help && <span className="adm-help">{f.help}</span>}
      <div className="adm-list">
        {value.map((it, i) => {
          const title = String(it[f.titleKey] || '').trim() || `${f.itemLabel} ${i + 1}`;
          const img = f.fields.find((x) => x.type === 'image');
          return (
            <div key={i} className="adm-li">
              <div className="adm-li-head" onClick={() => setOpen(open === i ? null : i)}>
                <span className="adm-li-num">{i + 1}</span>
                {img && typeof it[img.key] === 'string' && it[img.key] ? <img src={String(it[img.key])} alt="" style={{ width: 36, height: 28, objectFit: 'cover', borderRadius: 6 }} /> : null}
                <b>{title}</b>
                <div className="adm-li-tools" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naikkan"><Icon name="up" size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Turunkan"><Icon name="down" size={16} /></button>
                  {del === i ? (
                    <button type="button" onClick={() => { onChange(value.filter((_, j) => j !== i)); setOpen(null); setDel(null); }} onBlur={() => setDel(null)} aria-label="Yakin hapus" style={{ width: 'auto', padding: '0 10px', background: 'var(--red)', color: '#fff', borderColor: 'var(--red)', fontWeight: 700, fontSize: 13 }}>Yakin hapus?</button>
                  ) : (
                    <button type="button" onClick={() => setDel(i)} aria-label={`Hapus ${title}`}><Icon name="trash" size={16} /></button>
                  )}
                </div>
                <Icon name={open === i ? 'up' : 'down'} size={18} />
              </div>
              {open === i && (
                <div className="adm-li-body">
                  {f.fields.map((sf) => <Field key={sf.key} f={sf} value={it[sf.key]} onChange={(v) => set(i, sf.key, v)} />)}
                </div>
              )}
            </div>
          );
        })}
        <button type="button" className="adm-add" onClick={() => { onChange([...value, emptyItem(f.fields)]); setOpen(value.length); }}>
          <Icon name="plus" size={18} />Tambah {f.itemLabel.toLowerCase()}
        </button>
      </div>
    </div>
  );
}

export default function ContentForm({ section, initial }: { section: SectionDef; initial: Val }) {
  const [data, setData] = useState<Val>(initial);
  const [dirty, setDirty] = useState(false);
  const [state, run] = useActionState<ActionResult, FormData>(saveContent, null);

  useEffect(() => {
    if (!state) return;
    toast(state.message, !state.ok);
    if (state.ok) setDirty(false);
  }, [state]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return (
    <form action={run} className="adm-card adm-card-pad adm-form">
      <input type="hidden" name="section" value={section.key} />
      <input type="hidden" name="data" value={JSON.stringify(data)} />
      {section.fields.map((f) => (
        <Field key={f.key} f={f} value={data[f.key]} onChange={(v) => { setData((d) => ({ ...d, [f.key]: v })); setDirty(true); }} />
      ))}
      <div className="adm-sticky-save">
        <span className="adm-help">{dirty ? '● Ada perubahan yang belum disimpan' : 'Semua perubahan sudah tersimpan'}</span>
        <SubmitButton>Simpan perubahan</SubmitButton>
      </div>
    </form>
  );
}
