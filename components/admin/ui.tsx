'use client';

import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Icon from './Icon';

export type ActionResult = { ok: boolean; message: string; at?: number } | null;

/* ---------- Toast ---------- */
type ToastItem = { id: number; text: string; err: boolean };

export function toast(text: string, err = false) {
  window.dispatchEvent(new CustomEvent('adm-toast', { detail: { text, err } }));
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const { text, err } = (e as CustomEvent).detail;
      const id = Date.now() + Math.random();
      setItems((x) => [...x, { id, text, err }]);
      setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), err ? 6000 : 3500);
    };
    window.addEventListener('adm-toast', on);
    return () => window.removeEventListener('adm-toast', on);
  }, []);
  return (
    <div className="adm-toasts" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={'adm-toast' + (t.err ? ' err' : '')}><i>{t.err ? '!' : <Icon name="check" size={15} stroke={3} />}</i>{t.text}</div>
      ))}
    </div>
  );
}

/** Menampilkan pesan dari parameter ?pesan= / ?galat= (setelah redirect) lalu membersihkan URL. */
export function Flash() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    const ok = sp.get('pesan');
    const err = sp.get('galat');
    if (!ok && !err) return;
    if (ok) toast(ok);
    if (err) toast(err, true);
    const p = new URLSearchParams(sp.toString());
    p.delete('pesan');
    p.delete('galat');
    const qs = p.toString();
    router.replace(path + (qs ? '?' + qs : ''), { scroll: false });
  }, [sp, router, path]);
  return null;
}

/* ---------- Tombol & form ---------- */
export function SubmitButton({ children, className = 'adm-btn adm-btn-primary', pendingText = 'Menyimpan…', disabled }: { children: ReactNode; className?: string; pendingText?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || disabled}>
      {pending ? pendingText : children}
    </button>
  );
}

/** Form yang memanggil server action (prev, formData) lalu menampilkan hasilnya sebagai toast. */
export function ActionForm({ action, children, className, onDone, resetOnSuccess }: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  children: ReactNode; className?: string; onDone?: (r: ActionResult) => void; resetOnSuccess?: boolean;
}) {
  const [state, run] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state) return;
    toast(state.message, !state.ok);
    if (state.ok && resetOnSuccess) ref.current?.reset();
    onDone?.(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return <form ref={ref} action={run} className={className}>{children}</form>;
}

/* ---------- Modal & konfirmasi ---------- */
export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="adm-modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'adm-modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal-head"><h3>{title}</h3><button type="button" className="adm-x" onClick={onClose} aria-label="Tutup">×</button></div>
        <div className="adm-modal-body">{children}</div>
        {footer && <div className="adm-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/** Tombol yang meminta konfirmasi dulu, lalu menjalankan server action dengan field tersembunyi. */
export function ConfirmButton({ action, fields, label, title, message, confirmLabel = 'Ya, hapus', className = 'adm-btn adm-btn-danger adm-btn-sm', icon = 'trash', iconOnly }: {
  action: (fd: FormData) => Promise<void>; fields: Record<string, string | number>; label: string; title: string; message: ReactNode;
  confirmLabel?: string; className?: string; icon?: string; iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} title={label} aria-label={label}>
        <Icon name={icon} size={16} />{!iconOnly && label}
      </button>
      <form ref={formRef} action={action} hidden>
        {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={String(v)} />)}
      </form>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)} footer={<>
          <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setOpen(false)}>Batal</button>
          <button type="button" className="adm-btn adm-btn-danger-solid" onClick={() => { setOpen(false); formRef.current?.requestSubmit(); }}>{confirmLabel}</button>
        </>}>
          <div style={{ color: 'var(--ink2)', lineHeight: 1.6 }}>{message}</div>
        </Modal>
      )}
    </>
  );
}

export function Switch({ name, defaultChecked, label }: { name: string; defaultChecked?: boolean; label: string }) {
  return (
    <label className="adm-switch">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <i />
      <span>{label}</span>
    </label>
  );
}
