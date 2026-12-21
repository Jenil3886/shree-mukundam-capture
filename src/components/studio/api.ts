import { requestJson } from './request';

export {
  announceSessionChange,
  ApiError as StudioApiError,
  postJson,
  readWithRetry,
  sessionChangeKey,
  sessionCheckEvent,
  watchSession,
} from './request';

export interface StudioSession {
  authenticated: true;
  email: string;
  name?: string;
  role: 'owner' | 'portfolio-editor';
  permissions?: string[];
  expiresAt: string;
}

export function studioApi<T>(path: string, options?: RequestInit): Promise<T> {
  const upload = path.startsWith('/photos/') && options?.method === 'PUT';
  return requestJson<T>(path, options, {
    anonymous: path === '/enquiries' || path === '/photos',
    checkSession: upload,
    timeout: upload ? 45_000 : 8_000,
  });
}
