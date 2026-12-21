'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import styles from './change-password.module.css';

function PasswordField({ label, name }: { label: string; name: string }) {
  const [visible, setVisible] = useState(false);
  const current = name === 'currentPassword';
  const Icon = visible ? EyeOff : Eye;
  return <div className={styles.field}>
    <label htmlFor={name}>{label}</label>
    <div className="password-field">
      <input id={name} name={name} required type={visible ? 'text' : 'password'}
        minLength={current ? 1 : 15} maxLength={256} spellCheck={false} autoCapitalize="none"
        autoComplete={current ? 'current-password' : 'new-password'}
        aria-describedby={name === 'newPassword' ? 'password-length' : undefined} />
      <button type="button" className="password-toggle" aria-controls={name}
        aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        onClick={() => setVisible(value => !value)}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
    {name === 'newPassword' && <small id="password-length">Use at least 15 characters.</small>}
  </div>;
}

export function ChangePassword() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (values.newPassword !== values.confirmPassword) return setError('The new passwords do not match.');
    if (values.newPassword === values.currentPassword) return setError('Choose a different password.');
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/admin/password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values)
      });
      if (response.status === 401) return window.location.replace('/edit/admin');
      const result = await response.json();
      if (response.ok && result.ok) return window.location.replace('/edit/admin?changed=1');
      setError(result.error || 'Could not change your password.');
    } catch {
      setError('Could not confirm the change. Check your connection and sign in again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className={`admin-button ${styles.trigger}`} aria-haspopup="dialog"
      onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
      <KeyRound size={15} aria-hidden="true" />Change password
    </button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="change-password-title"
      onCancel={event => { if (busy) event.preventDefault(); }}
      onClose={() => { setOpen(false); setError(''); }}>
      {open && <form method="post" onSubmit={submit}>
        <header>
          <h2 id="change-password-title">Change password</h2>
          <button type="button" aria-label="Close" disabled={busy} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <fieldset disabled={busy}>
          <PasswordField name="currentPassword" label="Current password" />
          <PasswordField name="newPassword" label="New password" />
          <PasswordField name="confirmPassword" label="Confirm new password" />
        </fieldset>
        <p>You'll be signed out on all devices.</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" className="admin-button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className="admin-button primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
        </footer>
      </form>}
    </dialog>
  </>;
}
