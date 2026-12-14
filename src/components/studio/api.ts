const apiBase = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:3001/api' : '/api')
).replace(/\/+$/, '');

export const sessionChangeKey = 'shree-session-change';
export const sessionCheckEvent = 'shree-session-check';

export function announceSessionChange() {
  try {
    localStorage.setItem(sessionChangeKey, crypto.randomUUID());
  } catch {
    // The API is still checked on focus and by polling.
  }
}

export interface StudioSession {
  authenticated: true;
  email: string;
  name?: string;
  role: 'owner' | 'portfolio-editor';
  permissions?: string[];
  expiresAt: string;
}

export class StudioApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function studioApi<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    credentials: 'include',
    ...options,
  });
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    if (
      path !== '/studio/session' &&
      (response.status === 401 || response.status === 403)
    )
      window.dispatchEvent(new Event(sessionCheckEvent));
    throw new StudioApiError(
      response.status,
      body?.message ?? 'The studio service is unavailable. Try again shortly.',
    );
  }
  return body as T;
}

export function postJson(body: object): RequestInit {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

export function listenForSessionChange(check: () => void) {
  const events = new EventSource(apiBase + '/studio/session/changes', {
    withCredentials: true,
  });
  let retry: number | undefined;
  events.addEventListener('changed', () => {
    events.close();
    check();
    // The login response and the event travel on different connections.
    retry = window.setTimeout(check, 150);
  });
  events.onerror = () => events.close();
  return () => {
    events.close();
    window.clearTimeout(retry);
  };
}
