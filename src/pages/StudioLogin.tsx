import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  studioApi,
  postJson,
  type StudioSession,
} from '../components/studio/api';
import Photo from '../components/Photo';
import { storyCoverId } from '../data/photoPlacements';
import { portfolioEditorBase } from '../components/studio/deployment';
import { useStudio } from '../components/studio/studioContext';

function studioAccessUrl(path: '/studio/forgot-password') {
  const configured =
    import.meta.env.VITE_STUDIO_URL ||
    (import.meta.env.DEV ? 'http://localhost:5181' : '');
  if (!configured) return;
  try {
    const studio = new URL(configured);
    if (
      !(
        studio.protocol === 'https:' ||
        (import.meta.env.DEV && studio.protocol === 'http:')
      ) ||
      studio.username ||
      studio.password
    )
      return;
    const destination = new URL(path, studio.origin);
    destination.searchParams.set('returnTo', 'portfolio');
    return destination.href;
  } catch {
    return;
  }
}

function HostedEditorLink({ base }: { base: URL }) {
  const [params] = useSearchParams();
  const destination = new URL('studio/login', base);
  if (params.has('switch')) destination.searchParams.set('switch', '1');
  const href = destination.href;
  useEffect(() => {
    window.location.replace(href);
  }, [href]);

  return (
    <main id="main-content" tabIndex={-1} className="page-shell py-10">
      <h1 className="sr-only">Studio sign-in</h1>
      <a className="primary-action" href={href}>
        Continue to portfolio sign-in
      </a>
    </main>
  );
}

export default function StudioLogin() {
  return portfolioEditorBase ? (
    <HostedEditorLink base={portfolioEditorBase} />
  ) : (
    <PortfolioSignIn />
  );
}

function PortfolioSignIn() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const signingIn = !params.has('switch');
  const { authenticated, setSession, setEditing } = useStudio();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const reset = studioAccessUrl('/studio/forgot-password');

  function openPortfolio() {
    setEditing(true);
    navigate('/?edit=1', { replace: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError('');
    try {
      const session = await studioApi<StudioSession>(
        '/studio/login',
        postJson({
          email: values.get('email'),
          password: values.get('password'),
        }),
      );
      if (
        !session.authenticated ||
        !['owner', 'portfolio-editor'].includes(session.role)
      )
        throw new Error(
          'This account does not have portfolio editing permission.',
        );
      setSession(session);
      openPortfolio();
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? 'Could not connect to Studio. Please try again.'
          : cause instanceof Error
            ? cause.message
            : 'Could not sign in.',
      );
    } finally {
      const password = form.elements.namedItem('password');
      if (password instanceof HTMLInputElement) password.value = '';
      setBusy(false);
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="studio-login-page flex-1">
      <div className="studio-login-photo">
        <Photo
          id={storyCoverId('stone-courtyard-artisan')}
          editor={false}
          priority
        />
      </div>
      <div className="studio-login-panel">
        <p className="kicker">Portfolio photo editing</p>
        <h1 className="editorial-title">Team sign-in</h1>
        <p className="mt-2 text-sm text-on-muted">
          Use your Shree Capture Studio email and password.
        </p>
        {authenticated && signingIn ? (
          <button
            type="button"
            className="primary-action mt-6"
            onClick={openPortfolio}
          >
            Open portfolio editor
          </button>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
            <label className="flex flex-col gap-2 text-sm font-medium">
              Studio email
              <input
                type="email"
                className="field"
                name="email"
                autoComplete="username"
                required
                maxLength={254}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Password
              <input
                type="password"
                className="field"
                name="password"
                autoComplete="current-password"
                required
                maxLength={256}
              />
            </label>
            <button
              type="submit"
              className="primary-action disabled:opacity-60"
              disabled={busy}
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            {error && (
              <p role="alert" className="text-sm">
                {error}
              </p>
            )}
          </form>
        )}
        {authenticated && signingIn && (
          <Link className="mt-5 block underline" to="?switch=1">
            Switch account
          </Link>
        )}
        {reset && !authenticated && (
          <nav
            aria-label="Account access"
            className="mt-5 flex flex-wrap justify-between gap-3 text-sm"
          >
            <a
              className="underline decoration-gold underline-offset-4"
              href={reset}
            >
              Forgot password?
            </a>
          </nav>
        )}
      </div>
    </main>
  );
}
