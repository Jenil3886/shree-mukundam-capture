import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import {
  announceSessionChange,
  listenForSessionChange,
  sessionChangeKey,
  sessionCheckEvent,
  StudioApiError,
  studioApi,
  type StudioSession,
} from './api';
import { StudioContext, type StudioState } from './studioContext';

export default function StudioProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<StudioState['photos']>({});
  const [session, setSession] = useState<StudioSession | null>(null);
  const authenticated = session !== null;
  const [editing, setEditing] = useState(
    () => new URLSearchParams(window.location.search).get('edit') === '1',
  );
  const sessionRequest = useRef<AbortController | null>(null);

  const identity = useRef<string | null>(null);
  const applySession = useCallback((value: StudioSession | null) => {
    const next = value ? value.email + ':' + value.role : null;
    if (!value || (identity.current && identity.current !== next))
      setEditing(false);
    identity.current = next;
    setSession(value);
  }, []);

  const updateSession = useCallback(
    (value: StudioSession | null) => {
      sessionRequest.current?.abort();
      sessionRequest.current = null;
      applySession(value);
      announceSessionChange();
    },
    [applySession],
  );

  useEffect(() => {
    const controller = new AbortController();
    // Public browsing never waits indefinitely for optional remote overrides.
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    const options = { signal: controller.signal };
    void studioApi<SavedPhoto[]>('/photos', options)
      .then((placements) =>
        setPhotos(
          Object.fromEntries(placements.map((photo) => [photo.id, photo])),
        ),
      )
      .catch(() => {
        /* Bundled photos remain available if the API is offline. */
      });
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    function check(force = false) {
      if (sessionRequest.current && !force) return;
      sessionRequest.current?.abort();
      const controller = new AbortController();
      sessionRequest.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 6000);
      void studioApi<StudioSession>('/studio/session', {
        signal: controller.signal,
      })
        .then((result) => {
          if (!controller.signal.aborted)
            applySession(
              result.authenticated &&
                (result.role === 'owner' || result.role === 'portfolio-editor')
                ? result
                : null,
            );
        })
        .catch((error) => {
          if (
            !controller.signal.aborted &&
            error instanceof StudioApiError &&
            (error.status === 401 || error.status === 403)
          )
            applySession(null);
        })
        .finally(() => {
          window.clearTimeout(timeout);
          if (sessionRequest.current === controller)
            sessionRequest.current = null;
        });
    }
    const recheck = () => check(true);
    const storage = (event: StorageEvent) => {
      if (event.key === sessionChangeKey) recheck();
    };
    check();
    window.addEventListener('focus', recheck);
    window.addEventListener('storage', storage);
    window.addEventListener(sessionCheckEvent, recheck);
    document.addEventListener('visibilitychange', recheck);
    const poll = window.setInterval(check, 2_000);
    return () => {
      sessionRequest.current?.abort();
      sessionRequest.current = null;
      window.removeEventListener('focus', recheck);
      window.removeEventListener('storage', storage);
      window.removeEventListener(sessionCheckEvent, recheck);
      document.removeEventListener('visibilitychange', recheck);
      window.clearInterval(poll);
    };
  }, [applySession]);

  const expiresAt = session?.expiresAt;
  useEffect(() => {
    if (!expiresAt) return;
    const check = () => window.dispatchEvent(new Event(sessionCheckEvent));
    const timer = window.setTimeout(
      check,
      Math.max(0, Date.parse(expiresAt) - Date.now()),
    );
    const unsubscribe = listenForSessionChange(check);
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [expiresAt]);

  async function savePhoto(id: string, data: FormData) {
    const saved = await studioApi<SavedPhoto>(
      `/photos/${encodeURIComponent(id)}`,
      { method: 'PUT', body: data },
    );
    setPhotos((previous) => ({ ...previous, [id]: saved }));
  }

  return (
    <StudioContext.Provider
      value={{
        photos,
        authenticated,
        editing: authenticated && editing,
        setEditing,
        setSession: updateSession,
        savePhoto,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}
