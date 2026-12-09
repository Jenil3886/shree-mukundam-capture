import { useState } from 'react';
import { useStudio } from './studioContext';
import { studioApi } from './api';

export default function StudioToolbar() {
  const { authenticated, editing, setEditing, setAuthenticated } = useStudio();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authenticated) return null;

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await studioApi('/studio/logout', { method: 'POST' });
      setAuthenticated(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign out.');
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
