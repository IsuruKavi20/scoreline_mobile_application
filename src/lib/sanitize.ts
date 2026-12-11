/**
 * Defensive helpers for data that comes from outside the app (API, storage).
 * Never trust external data: strip markup, clamp lengths, allow only https URLs.
 */
const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

export function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .trim();
}

export function clampText(input: string, max: number): string {
  return input.length <= max ? input : `${input.slice(0, max - 1).trimEnd()}…`;
}

/** Returns the URL only if it parses and uses https:, otherwise undefined. */
export function safeHttpsUrl(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (!/^https:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) return undefined;
  return trimmed;
}

/** TheSportsDB websites come without a scheme ("www.arsenal.com"). Upgrade to https. */
export function normaliseWebsite(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:/i.test(trimmed)) return undefined;
  const withScheme = trimmed.replace(/^http:\/\//i, 'https://');
  return safeHttpsUrl(/^https:\/\//i.test(withScheme) ? withScheme : `https://${withScheme}`);
}

export function safeHex(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  return /^#[0-9A-F]{6}$/i.test(input.trim()) ? input.trim() : undefined;
}

export function cleanString(input: string | null | undefined): string | undefined {
  if (input == null) return undefined;
  const cleaned = stripHtml(input);
  return cleaned.length > 0 ? cleaned : undefined;
}
