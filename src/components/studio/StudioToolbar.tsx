import { useState } from 'react';
import { useStudio } from './studioContext';
import { postJson, studioApi } from './api';

export default function StudioToolbar() {
  const { authenticated, editing, setEditing, setSession } = useStudio();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authenticated) return null;

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await studioApi('/studio/logout', postJson({}));
      setSession(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign out.');
    } finally {
      setBusy(false);
    }
  }

  async function signOutAll() {
    const currentPassword = window.prompt(
      'Enter your current password to sign out all devices.',
    );
    if (!currentPassword) return;
    setBusy(true);
    setError('');
    try {
      await studioApi(
        '/studio/sessions/revoke-all',
        postJson({ currentPassword }),
      );
      setSession(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not sign out all devices.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside
      aria-label="Studio controls"
      className="border-b border-outline bg-surface-low"
    >
      <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-3">
        <span className="kicker">Studio</span>
        <div className="flex items-center gap-4 text-sm">
          <button
            type="button"
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
            className={
              editing
                ? 'primary-action'
                : 'rounded-sm border border-outline px-4 py-2'
            }
          >
            Edit mode
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={signOut}
            className="underline decoration-gold underline-offset-4"
          >
            Sign out
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={signOutAll}
            className="underline decoration-gold underline-offset-4"
          >
            Sign out all devices
          </button>
        </div>
        {error && (
          <p role="alert" className="w-full text-sm">
            {error}
          </p>
        )}
      </div>
    </aside>
  );
}
