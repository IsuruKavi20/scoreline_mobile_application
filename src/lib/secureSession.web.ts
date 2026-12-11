/**
 * Web preview only. Browsers have no Keychain/Keystore, and localStorage is
 * readable by any script on the page — so on web the session is kept in
 * memory only and is lost on reload. Native builds use secureSession.ts.
 */
export interface StoredSession {
  accessToken: string;
  expiresAt: number;
}

let memorySession: StoredSession | null = null;

export async function saveSession(session: StoredSession): Promise<void> {
  memorySession = { ...session };
}

export async function loadSession(): Promise<StoredSession | null> {
  return memorySession;
}

export async function clearSession(): Promise<boolean> {
  memorySession = null;
  return true;
}

export function isExpired(session: StoredSession, now: number = Date.now()): boolean {
  return session.expiresAt <= now;
}
