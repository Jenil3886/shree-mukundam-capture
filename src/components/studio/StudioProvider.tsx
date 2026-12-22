import { useLocation } from 'react-router-dom';
import { portfolioEditorBase } from './deployment';
import { useEffect, useState, type ReactNode } from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import { readWithRetry, studioApi, type StudioSession } from './api';
import { StudioContext, type StudioState } from './studioContext';
import { isSessionIdentity, useSession } from './useSession';

function isPortfolioSession(value: unknown): value is StudioSession {
  return (
    isSessionIdentity(value) &&
    (value.role === 'owner' || value.role === 'portfolio-editor')
  );
}

export default function StudioProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<StudioState['photos']>({});
  const { search, pathname } = useLocation();
  const packagesPage = /^\/packages(?:\/|$)/.test(pathname);
  const { session, status, refresh, update } = useSession(
    '/studio/session',
    isPortfolioSession,
    !portfolioEditorBase && !packagesPage,
  );
  const authenticated = !packagesPage && status === 'authenticated';
  const [editing, setEditing] = useState(
    () => new URLSearchParams(search).get('edit') === '1',
  );
  const sessionKey = session
    ? [session.email, session.role, session.expiresAt].join(':')
    : '';
  function updateSession(value: StudioSession | null) {
    if (!value) setEditing(false);
    update(value);
  }

  useEffect(() => {
    if (packagesPage) return;
    const controller = new AbortController();
    const { signal } = controller;
    let pending = false;
    const load = () => {
      if (signal.aborted || pending) return;
      pending = true;
      void readWithRetry(
        () => studioApi<SavedPhoto[]>('/photos', { signal }),
        signal,
      )
        .then((placements) => {
          if (controller.signal.aborted || !Array.isArray(placements)) return;
          setPhotos((current) => {
            const next = { ...current };
            for (const photo of placements) {
              if ((next[photo.id]?.revision ?? -1) < photo.revision)
                next[photo.id] = photo;
            }
            return next;
          });
        })
        .catch(() => {
          // Bundled photos remain available if the API is offline.
        })
        .finally(() => {
          pending = false;
        });
    };
    if (import.meta.env.BASE_URL !== '/' || document.readyState === 'complete')
      queueMicrotask(load);
    else window.addEventListener('load', load, { once: true });
    window.addEventListener('online', load);
    return () => {
      window.removeEventListener('load', load);
      window.removeEventListener('online', load);
      controller.abort();
    };
  }, [packagesPage]);

  async function savePhoto(id: string, data: FormData) {
    if (!authenticated) throw new Error('Verify Studio access before saving.');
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
        sessionKey,
        sessionStatus: status,
        editingRequested: editing,
        refreshSession: refresh,
        savePhoto,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}
