import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useStudio } from './studioContext';
import { postJson, studioApi } from './api';

export default function StudioToolbar() {
  const {
    authenticated,
    editing,
    editingRequested,
    sessionStatus,
    refreshSession,
    setEditing,
    setSession,
  } = useStudio();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authenticated) {
    if (
      location.pathname === '/studio/login' ||
      (!editingRequested &&
        new URLSearchParams(location.search).get('edit') !== '1')
    )
      return null;
    const signedOut =
      sessionStatus === 'signed-out' || sessionStatus === 'expired';
    return (
      <aside
        aria-label="Portfolio editor access"
        className="border-b border-outline bg-surface-low"
      >
        <div className="page-shell flex flex-wrap items-center gap-3 py-3 text-sm">
          {sessionStatus === 'checking' ? (
            <p role="status">Checking portfolio editor access…</p>
          ) : signedOut || sessionStatus === 'forbidden' ? (
            <>
              <p role="status">
                {sessionStatus === 'forbidden'
                  ? 'This account cannot edit portfolio photos.'
                  : sessionStatus === 'expired'
                    ? 'Your Studio session ended.'
                    : 'Sign in to edit portfolio photos.'}
              </p>
              <Link
                className="underline"
                to={
                  sessionStatus === 'forbidden'
                    ? '/studio/login?switch=1'
                    : '/studio/login'
                }
              >
                Studio sign-in
              </Link>
            </>
          ) : (
            <>
              <p role="alert">Could not verify portfolio editor access.</p>
              <button className="underline" onClick={refreshSession}>
                Try again
              </button>
            </>
          )}
        </div>
      </aside>
    );
  }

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
