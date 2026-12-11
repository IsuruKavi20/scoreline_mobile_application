import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { logger } from '../../lib/logger';

export type PhotoSource = 'camera' | 'library';

export type PickResult =
  | { kind: 'picked'; uri: string }
  | { kind: 'cancelled' }
  /** User said no this time — we may ask again later. */
  | { kind: 'denied' }
  /** User permanently denied — only the OS Settings app can re-enable it. */
  | { kind: 'blocked' }
  | { kind: 'error' };

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.7,
  // Strip EXIF (GPS location etc.) — we never need it, so we never keep it.
  exif: false,
  base64: false,
};

/** Asks for permission only at the moment of use (least privilege). */
async function ensurePermission(source: PhotoSource): Promise<'granted' | 'denied' | 'blocked'> {
  const response =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (response.granted) return 'granted';
  return response.canAskAgain ? 'denied' : 'blocked';
}

export async function pickPhoto(source: PhotoSource): Promise<PickResult> {
  try {
    const permission = await ensurePermission(source);
    if (permission !== 'granted') return { kind: permission };
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (result.canceled || !result.assets?.[0]) return { kind: 'cancelled' };
    return { kind: 'picked', uri: result.assets[0].uri };
  } catch (error) {
    logger.warn('Photo picking failed', { error });
    return { kind: 'error' };
  }
}

function notesDirectory(userId: number): Directory {
  const dir = new Directory(Paths.document, 'notes', String(userId));
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/**
 * Copies a picked image (which lives in a temporary cache) into the app's
 * private document directory so it survives restarts. Returns the new URI.
 */
export async function persistPhoto(userId: number, teamId: string, tempUri: string): Promise<string> {
  const source = new File(tempUri);
  const target = new File(notesDirectory(userId), `${teamId}-${Date.now()}.jpg`);
  await source.copy(target);
  return target.uri;
}

/** Only deletes files inside our own notes directory; idempotent. */
export function deletePhoto(uri: string | undefined): void {
  if (!uri) return;
  try {
    const notesRoot = new Directory(Paths.document, 'notes').uri;
    if (!uri.startsWith(notesRoot)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (error) {
    logger.warn('Failed to delete photo', { error });
  }
}

export function photoExists(uri: string | undefined): boolean {
  if (!uri) return false;
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}
