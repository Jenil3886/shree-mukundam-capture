import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const storageKey = 'public-scroll-position';
const historyLimit = 50;

export default function PageEffects() {
  const { key, pathname, search, hash } = useLocation();
  const navigation = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const previousPath = useRef<string>(undefined);

  useLayoutEffect(() => {
    const oldRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const previous = previousPath.current;
    previousPath.current = pathname;
    const firstRender = previous === undefined;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const target = hash && document.getElementById(hash.slice(1));
    let saved = navigation === 'POP' ? positions.current.get(key) : undefined;
    if (firstRender && saved === undefined) {
      try {
        const raw = sessionStorage.getItem(storageKey);
        sessionStorage.removeItem(storageKey);
        const stored = JSON.parse(raw ?? 'null');
        if (
          stored?.key === key &&
          stored.pathname === pathname &&
          Number.isFinite(stored.top)
        )
          saved = stored.top;
      } catch {
        // The browser can still handle scrolling when storage is unavailable.
      }
    }

    if (saved !== undefined)
      window.scrollTo({ top: saved, behavior: 'instant' });
    else if (target) {
      target.scrollIntoView({
        behavior:
          firstRender || navigation === 'POP' || motion.matches
            ? 'instant'
            : 'smooth',
      });
    } else if (
      !firstRender &&
      (pathname !== previous || navigation === 'POP')
    ) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (!firstRender && pathname !== previous) {
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }

    const remember = () => {
      const entries = positions.current;
      entries.set(key, window.scrollY);
      if (entries.size > historyLimit) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
    };
    const persist = () => {
      try {
        if (hash || search || pathname.startsWith('/packages/shared')) {
          sessionStorage.removeItem(storageKey);
          return;
        }
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ key, pathname, top: window.scrollY }),
        );
      } catch {
        // In-memory route restoration still works.
      }
    };

    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      window.removeEventListener('scroll', remember);
      window.removeEventListener('pagehide', persist);
      history.scrollRestoration = oldRestoration;
    };
  }, [hash, key, navigation, pathname, search]);

  return null;
}
