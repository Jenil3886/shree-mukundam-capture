import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import { StudioApiError, studioApi, type StudioSession } from './api';
import { StudioContext, type StudioState } from './studioContext';

export default function StudioProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<StudioState['photos']>({});
  const [session, setSession] = useState<StudioSession | null>(null);
  const authenticated = session !== null;
  const [editing, setEditing] = useState(
    () => new URLSearchParams(window.location.search).get('edit') === '1',
  );
  const sessionRequest = useRef<AbortController | null>(null);

  const updateSession = useCallback((value: StudioSession | null) => {
    sessionRequest.current?.abort();
    setSession(value);
    if (!value) setEditing(false);
  }, []);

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
    function check() {
      sessionRequest.current?.abort();
      const controller = new AbortController();
      sessionRequest.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 6000);
      void studioApi<StudioSession>('/studio/session', {
        signal: controller.signal,
      })
        .then((result) => {
          if (!controller.signal.aborted)
            updateSession(
              result.authenticated && result.role === 'owner' ? result : null,
            );
        })
        .catch((error) => {
          if (
            !controller.signal.aborted &&
            error instanceof StudioApiError &&
            (error.status === 401 || error.status === 403)
          )
            updateSession(null);
        })
        .finally(() => window.clearTimeout(timeout));
    }
    check();
    window.addEventListener('focus', check);
    const poll = authenticated ? window.setInterval(check, 30_000) : undefined;
    return () => {
      sessionRequest.current?.abort();
      window.removeEventListener('focus', check);
      window.clearInterval(poll);
    };
  }, [authenticated, updateSession]);

  const expiresAt = session?.expiresAt;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = window.setTimeout(
      () => updateSession(null),
      Math.max(0, Date.parse(expiresAt) - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [expiresAt, updateSession]);

  async function savePhoto(id: string, data: FormData) {
    try {
      const saved = await studioApi<SavedPhoto>(
        `/photos/${encodeURIComponent(id)}`,
        { method: 'PUT', body: data },
      );
      setPhotos((previous) => ({ ...previous, [id]: saved }));
    } catch (error) {
      if (
        error instanceof StudioApiError &&
        (error.status === 401 || error.status === 403)
      )
        updateSession(null);
      throw error;
    }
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
