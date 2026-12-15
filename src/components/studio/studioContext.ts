import type { SessionStatus } from './useSession';
import { createContext, useContext } from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';
import type { StudioSession } from './api';

export interface StudioState {
  photos: Record<string, SavedPhoto | undefined>;
  authenticated: boolean;
  sessionStatus: SessionStatus;
  refreshSession: () => void;
  editing: boolean;
  editingRequested: boolean;
  sessionKey: string;
  setEditing(value: boolean): void;
  setSession(value: StudioSession | null): void;
  savePhoto(id: string, data: FormData): Promise<void>;
}

export const StudioContext = createContext<StudioState | null>(null);

export function useStudio() {
  const studio = useContext(StudioContext);
  if (!studio) throw new Error('StudioProvider is required.');
  return studio;
}
