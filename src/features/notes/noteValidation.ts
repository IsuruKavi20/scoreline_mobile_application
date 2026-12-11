import { NOTE_MAX_LENGTH } from '../../config/env';

export type NoteValidation = { ok: true; text: string } | { ok: false; error: string };

/** A note needs text or a photo; text is trimmed, control characters removed and length-capped. */
export function validateNote({ text, hasPhoto }: { text: string; hasPhoto: boolean }): NoteValidation {
  const cleaned = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (cleaned.length > NOTE_MAX_LENGTH) {
    return { ok: false, error: `Keep your note under ${NOTE_MAX_LENGTH} characters.` };
  }
  if (!cleaned && !hasPhoto) {
    return { ok: false, error: 'Write a short note or attach a photo.' };
  }
  return { ok: true, text: cleaned };
}
