'use client';

import { useActionState, useState } from 'react';
import { login } from '../actions';
import { SubmitButton } from '@/components/admin/ui';

export default function LoginForm() {
  const [state, run] = useActionState(login, null);
  const [show, setShow] = useState(false);
  return (
    <form action={run} className="adm-form">
      {state && !state.ok && <div className="adm-callout" role="alert">{state.message}</div>}
      <div className="adm-field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="adm-input" autoComplete="username" required autoFocus placeholder="nama@email.com" />
      </div>
      <div className="adm-field">
        <label htmlFor="password">Kata sandi</label>
        <div style={{ position: 'relative' }}>
          <input id="password" name="password" type={show ? 'text' : 'password'} className="adm-input" autoComplete="current-password" required style={{ paddingRight: 84 }} />
          <button type="button" onClick={() => setShow((x) => !x)} className="adm-btn adm-btn-ghost adm-btn-sm" style={{ position: 'absolute', right: 5, top: 5, minHeight: 36 }}>{show ? 'Tutup' : 'Lihat'}</button>
        </div>
      </div>
      <SubmitButton className="adm-btn adm-btn-primary" pendingText="Memeriksa…">Masuk ke Dashboard</SubmitButton>
    </form>
  );
}
