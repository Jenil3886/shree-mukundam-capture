import { useEffect, useState, type ReactNode } from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import { StudioApiError, studioApi } from './api';
import { StudioContext, type StudioState } from './studioContext';

export default function StudioProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<StudioState['photos']>({});
  const [session, setSession] = useState<boolean>();
  const authenticated = session === true;
  const [editing, setEditing] = useState(false);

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
    void studioApi<{ authenticated: boolean }>('/studio/session', options)
      .then((result) =>
        setSession((current) => current ?? result.authenticated),
      )
      .catch(() => {
        /* An unavailable session endpoint keeps the site in public mode. */
      });
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  function updateAuthentication(value: boolean) {
    setSession(value);
    if (!value) setEditing(false);
  }

  async function savePhoto(id: string, data: FormData) {
    try {
      const saved = await studioApi<SavedPhoto>(
        `/photos/${encodeURIComponent(id)}`,
        { method: 'PUT', body: data },
      );
      setPhotos((previous) => ({ ...previous, [id]: saved }));
    } catch (error) {
      if (error instanceof StudioApiError && error.status === 401)
        updateAuthentication(false);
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
        setAuthenticated: updateAuthentication,
        savePhoto,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}
