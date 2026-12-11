import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { safeHttpsUrl } from '../../lib/sanitize';
import { useAppDispatch, useAppSelector } from '../../store';
import { signOut } from '../../store/session';
import { colors, radii, sizes, spacing, typography } from '../../theme/tokens';
import { selectNotesCount } from '../notes/notesSlice';

function Stat({ value, label, icon }: { value: number; label: string; icon: 'heart' | 'edit-3' }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Feather name={icon} size={18} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const expiresAt = useAppSelector((s) => s.auth.expiresAt);
  const favouriteCount = useAppSelector((s) => s.favourites.items.length);
  const notesCount = useAppSelector(selectNotesCount);

  if (!user) return null;
  const avatar = safeHttpsUrl(user.image);
  const expiry = expiresAt
    ? new Date(expiresAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : undefined;

  const confirmLogout = () => {
    Alert.alert('Sign out?', 'Your favourites and notes stay saved on this device for next time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => dispatch(signOut(undefined)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} accessibilityLabel="Your profile picture" />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.initials}>{user.firstName.charAt(0)}</Text>
            </View>
          )}
          <Text style={styles.name} accessibilityRole="header">
            {user.firstName} {user.lastName}
          </Text>
          <Text style={styles.handle}>@{user.username}</Text>
        </View>

        <View style={styles.stats}>
          <Stat value={favouriteCount} label="Favourites" icon="heart" />
          <Stat value={notesCount} label="Notes" icon="edit-3" />
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <Feather name="mail" size={18} color={colors.textMuted} />
            <Text style={styles.rowText}>{user.email}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Feather name="shield" size={18} color={colors.success} />
            <Text style={styles.rowText}>
              Signed in securely{expiry ? ` · session ends at ${expiry}` : ''}
            </Text>
          </View>
        </View>

        <Button label="Sign out" icon="log-out" variant="danger" onPress={confirmLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.lg, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: spacing.xxs, paddingTop: spacing.lg },
  avatar: { width: sizes.avatar, height: sizes.avatar, borderRadius: radii.pill, backgroundColor: colors.primarySoft, marginBottom: spacing.sm },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { ...typography.display, color: colors.primary },
  name: { ...typography.title, color: colors.ink },
  handle: { ...typography.body, color: colors.textMuted },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surface },
  statValue: { ...typography.title, color: colors.ink },
  statLabel: { ...typography.caption, color: colors.textMuted },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: sizes.touch + spacing.xs },
  rowText: { ...typography.body, color: colors.text, flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
