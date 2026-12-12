/**
 * Web preview only: browsers have no app document directory, so a picked photo
 * is shown for the current session but not persisted. Native uses photoService.ts.
 */
import * as ImagePicker from 'expo-image-picker';

export type PhotoSource = 'camera' | 'library';

export type PickResult =
  | { kind: 'picked'; uri: string }
  | { kind: 'cancelled' }
  | { kind: 'denied' }
  | { kind: 'blocked' }
  | { kind: 'error' };

export async function pickPhoto(_source: PhotoSource): Promise<PickResult> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (result.canceled || !result.assets?.[0]) return { kind: 'cancelled' };
    return { kind: 'picked', uri: result.assets[0].uri };
  } catch {
    return { kind: 'error' };
  }
}

export async function persistPhoto(_userId: number, _teamId: string, tempUri: string): Promise<string> {
  return tempUri;
}

export function deletePhoto(_userId: number | undefined, _uri: string | undefined): void {}

export function deleteAllPhotos(_userId: number): void {}

export function photoExists(uri: string | undefined): boolean {
  return Boolean(uri);
}
