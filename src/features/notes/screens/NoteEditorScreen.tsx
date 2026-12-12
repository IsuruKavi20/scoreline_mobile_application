import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { IconButton } from '../../../components/IconButton';
import { TextField } from '../../../components/TextField';
import { NOTE_MAX_LENGTH } from '../../../config/env';
import { confirmDestructive } from '../../../lib/confirm';
import { haptics } from '../../../lib/haptics';
import type { AppStackScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';
import { validateNote } from '../noteValidation';
import { noteDeleted, noteSaved, selectNote } from '../notesSlice';
import { deletePhoto, persistPhoto, photoExists, pickPhoto, type PhotoSource } from '../photoService';

type PermissionProblem = { source: PhotoSource; blocked: boolean } | null;

const SOURCE_NAME: Record<PhotoSource, string> = { camera: 'camera', library: 'photo library' };

export function NoteEditorScreen({ route, navigation }: AppStackScreenProps<'NoteEditor'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { teamId, teamName } = route.params;
  const dispatch = useAppDispatch();
  const userId = useAppSelector((s) => s.auth.user?.id);
  const existing = useAppSelector(selectNote(teamId));

  const [text, setText] = useState(existing?.text ?? '');
  const [photoUri, setPhotoUri] = useState<string | undefined>(
    photoExists(existing?.photoUri) ? existing?.photoUri : undefined,
  );
  /** Picked but not yet saved — lives in the picker's temporary cache. */
  const [pendingUri, setPendingUri] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [permission, setPermission] = useState<PermissionProblem>(null);
  const [saving, setSaving] = useState(false);

  const previewUri = pendingUri ?? photoUri;
  const remaining = NOTE_MAX_LENGTH - text.length;

  const choose = async (source: PhotoSource) => {
    setPermission(null);
    const result = await pickPhoto(source);
    switch (result.kind) {
      case 'picked':
        setPendingUri(result.uri);
        setError(undefined);
        break;
      case 'denied':
        setPermission({ source, blocked: false });
        break;
      case 'blocked':
        setPermission({ source, blocked: true });
        break;
      case 'error':
        setError('Something went wrong while opening the ' + SOURCE_NAME[source] + '.');
        break;
      default:
        break;
    }
  };

  const removePhoto = () => {
    setPendingUri(undefined);
    setPhotoUri(undefined);
  };

  const save = async () => {
    if (!userId) return;
    const validation = validateNote({ text, hasPhoto: Boolean(previewUri) });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setSaving(true);
    try {
      let finalUri = photoUri;
      if (pendingUri) finalUri = await persistPhoto(userId, teamId, pendingUri);
      // Clean up the old file if it was replaced or removed.
      if (existing?.photoUri && existing.photoUri !== finalUri) deletePhoto(userId, existing.photoUri);
      dispatch(noteSaved({ teamId, note: { text: validation.text, photoUri: finalUri, updatedAt: Date.now() } }));
      haptics.success();
      navigation.goBack();
    } catch {
      setError('Could not save your photo. Please try again.');
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    confirmDestructive({
      title: 'Delete note?',
      message: 'Your note and photo for this team will be removed.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        deletePhoto(userId, existing?.photoUri);
        dispatch(noteDeleted(teamId));
        haptics.warning();
        navigation.goBack();
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'top']}>
      <View style={styles.header}>
        <IconButton icon="x" accessibilityLabel="Close without saving" onPress={navigation.goBack} />
        <View style={styles.headerText}>
          <Text style={styles.overline}>{existing ? 'EDIT NOTE' : 'NEW NOTE'}</Text>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {teamName}
          </Text>
        </View>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {previewUri ? (
            <View>
              <Image source={{ uri: previewUri }} style={styles.photo} contentFit="cover" accessibilityLabel="Selected photo" />
              <View style={styles.photoActions}>
                <IconButton icon="trash-2" accessibilityLabel="Remove photo" onPress={removePhoto} color={colors.textOnPrimary} background={colors.overlay} />
              </View>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Feather name="image" size={32} color={colors.textMuted} />
              <Text style={styles.placeholderText}>Add a photo from a match day, a stadium visit or your jersey.</Text>
            </View>
          )}

          <View style={styles.row}>
            <View style={styles.flex}>
              <Button label="Camera" icon="camera" variant="secondary" onPress={() => choose('camera')} />
            </View>
            <View style={styles.flex}>
              <Button label="Gallery" icon="image" variant="secondary" onPress={() => choose('library')} />
            </View>
          </View>

          {permission ? (
            <View style={styles.permission}>
              <Banner
                tone="danger"
                message={
                  permission.blocked
                    ? `Access to your ${SOURCE_NAME[permission.source]} is turned off. You can enable it in Settings — your note works without a photo too.`
                    : `Scoreline needs access to your ${SOURCE_NAME[permission.source]} to attach a photo. We only use it when you tap this button.`
                }
              />
              {permission.blocked ? (
                <Button label="Open Settings" icon="settings" variant="ghost" onPress={() => Linking.openSettings().catch(() => undefined)} />
              ) : (
                <Button label="Try again" icon="refresh-cw" variant="ghost" onPress={() => choose(permission.source)} />
              )}
            </View>
          ) : null}

          <TextField
            label="Your note"
            multiline
            value={text}
            onChangeText={(t) => {
              setText(t);
              if (error) setError(undefined);
            }}
            maxLength={NOTE_MAX_LENGTH}
            placeholder="e.g. Saw them win 3–1 at home in 2024!"
            error={error}
            testID="note-text"
          />
          <Text style={[styles.counter, remaining < 20 && styles.counterWarn]} accessibilityLiveRegion="polite">
            {remaining} characters left
          </Text>

          <Button label="Save note" icon="check" onPress={save} loading={saving} />
          {existing ? <Button label="Delete note" icon="trash-2" variant="danger" onPress={confirmDelete} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xs, paddingVertical: spacing.xs },
  headerText: { flex: 1 },
  overline: { ...typography.overline, color: colors.primary },
  title: { ...typography.title, color: colors.ink },
  content: { padding: spacing.md, gap: spacing.md, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt },
  photoActions: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  placeholder: {
    aspectRatio: 16 / 9,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
  },
  placeholderText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  row: { flexDirection: 'row', gap: spacing.sm },
  permission: { gap: spacing.xs },
  counter: { ...typography.caption, color: colors.textMuted, textAlign: 'right', marginTop: -spacing.xs },
  counterWarn: { color: colors.warning },
}));
