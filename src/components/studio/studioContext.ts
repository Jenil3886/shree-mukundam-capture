import { createContext, useContext } from 'react';
import type { SavedPhoto } from '../../data/photoPlacements';

export interface StudioState {
  photos: Record<string, SavedPhoto | undefined>;
  authenticated: boolean;
  editing: boolean;
  setEditing(value: boolean): void;
  setAuthenticated(value: boolean): void;
  savePhoto(id: string, data: FormData): Promise<void>;
}

export const StudioContext = createContext<StudioState | null>(null);

export function useStudio() {
  const studio = useContext(StudioContext);
  if (!studio) throw new Error('StudioProvider is required.');
  return studio;
}
