/* eslint-disable no-console */
const SENSITIVE = /token|password|secret|authorization/i;

function redact(value: unknown): unknown {
  if (value == null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(redact);
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([k, v]) => [
      k,
      SENSITIVE.test(k) ? '[redacted]' : redact(v),
    ]),
  );
}

/** Dev-only logger that never prints secrets. Silent in production builds. */
export const logger = {
  warn(message: string, context?: unknown) {
    if (__DEV__) console.warn(`[scoreline] ${message}`, redact(context));
  },
  error(message: string, context?: unknown) {
    if (__DEV__) console.error(`[scoreline] ${message}`, redact(context));
  },
};

export const __test__ = { redact };
