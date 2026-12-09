import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { studioApi, postJson } from '../components/studio/api';
import { useStudio } from '../components/studio/studioContext';

export default function StudioLogin() {
  const navigate = useNavigate();
  const { setAuthenticated } = useStudio();
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (token) {
        await studioApi('/studio/verify', postJson({ token }));
        setAuthenticated(true);
        navigate('/', { replace: true });
      } else {
        const result = await studioApi<{ message: string }>(
          '/studio/login',
          postJson({ email }),
        );
        setMessage(result.message);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not connect to the studio.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell flex-1 py-10 md:py-16">
      <div className="mx-auto max-w-md rounded-sm border border-outline bg-surface-low p-6 md:p-8">
        <p className="kicker">Private studio</p>
        <h1 className="heading-serif mt-2 text-4xl">Studio sign-in</h1>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
          {token ? (
            <p className="text-sm text-on-muted">
              Continue to sign in with this link.
            </p>
          ) : (
            <label className="flex flex-col gap-2 text-sm font-medium">
              Studio email
              <input
                type="email"
                className="field"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
          )}
          <button
            type="submit"
            className="primary-action disabled:opacity-60"
            disabled={busy}
          >
            {token ? 'Continue as admin' : 'Email me a sign-in link'}
          </button>
          {token && (
            <button
              type="button"
              disabled={busy}
              className="text-sm underline"
              onClick={() => {
                setError('');
                navigate('/studio/login', { replace: true });
              }}
            >
              Request a new link
            </button>
          )}
          {!token && message && (
            <p role="status" className="text-sm">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm">
              {error}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
