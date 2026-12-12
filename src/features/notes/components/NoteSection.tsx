import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { Button } from '../../../components/Button';
import { radii, spacing, typography } from '../../../theme/tokens';
import type { TeamNote } from '../notesSlice';
import { photoExists } from '../photoService';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

interface NoteSectionProps {
  isFavourite: boolean;
  note?: TeamNote;
  onEdit: () => void;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** The twist: personal notes & photos, only available for favourites. */
export function NoteSection({ isFavourite, note, onEdit }: NoteSectionProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  if (!isFavourite) {
    return (
      <View style={[styles.card, styles.muted]}>
        <Feather name="lock" size={18} color={colors.textMuted} />
        <Text style={styles.mutedText}>Add this team to your favourites to attach a personal note and photo.</Text>
      </View>
    );
  }

  if (!note) {
    return (
      <View style={styles.card}>
        <Text style={styles.heading}>My note</Text>
        <Text style={styles.body}>
          Remember a match, a stadium visit or why you follow this team — add a note and a photo.
        </Text>
        <Button label="Add note & photo" icon="plus" variant="secondary" onPress={onEdit} />
      </View>
    );
  }

  const showPhoto = photoExists(note.photoUri);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.heading}>My note</Text>
        <Text style={styles.date}>Edited {formatDate(note.updatedAt)}</Text>
      </View>
      {showPhoto && note.photoUri ? (
        <Image
          source={{ uri: note.photoUri }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel="Your attached photo"
        />
      ) : null}
      {note.text ? <Text style={styles.body}>{note.text}</Text> : null}
      <Button label="Edit note" icon="edit-2" variant="ghost" onPress={onEdit} />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  muted: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceAlt, borderColor: colors.transparent },
  mutedText: { ...typography.caption, color: colors.textMuted, flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  heading: { ...typography.subtitle, color: colors.ink },
  date: { ...typography.caption, color: colors.textMuted },
  body: { ...typography.body, color: colors.text },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.md, backgroundColor: colors.surfaceAlt },
}));
