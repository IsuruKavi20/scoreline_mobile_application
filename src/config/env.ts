/** App-wide configuration. All remote hosts are HTTPS-only (encryption in transit). */
export const AUTH_BASE_URL = 'https://dummyjson.com';
/** TheSportsDB public test key "123" — public by design, not a secret. */
export const SPORTS_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123/';
/** Session lifetime requested from DummyJSON. */
export const SESSION_TTL_MINUTES = 60;
export const NOTE_MAX_LENGTH = 280;
export const PERSIST_DEBOUNCE_MS = 300;
