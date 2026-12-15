import { portfolioEditorBase } from './deployment';
import { useEffect, useState, type ReactNode } from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import { studioApi, type StudioSession } from './api';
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
  const { session, status, refresh, update } = useSession(
    '/studio/session',
    isPortfolioSession,
    !portfolioEditorBase,
  );
  const authenticated = status === 'authenticated';
  const [editing, setEditing] = useState(
    () => new URLSearchParams(window.location.search).get('edit') === '1',
  );
  const sessionKey = session
    ? [session.email, session.role, session.expiresAt].join(':')
    : '';
  function updateSession(value: StudioSession | null) {
    if (!value) setEditing(false);
    update(value);
  }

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
