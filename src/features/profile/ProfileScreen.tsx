import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { confirmDestructive } from '../../lib/confirm';
import { safeHttpsUrl } from '../../lib/sanitize';
import { useAppDispatch, useAppSelector } from '../../store';
import { signOut } from '../../store/session';
import { colors, radii, shadow, sizes, spacing, typography } from '../../theme/tokens';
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
  const insets = useSafeAreaInsets();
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
    confirmDestructive({
      title: 'Sign out?',
      message: 'Your favourites and notes stay saved on this device for next time.',
      confirmLabel: 'Sign out',
      onConfirm: () => dispatch(signOut(undefined)),
    });
  };

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.scroll}>
      <LinearGradient
        colors={[colors.heroStart, colors.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.banner, { paddingTop: insets.top + spacing.lg }]}
      >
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
      </LinearGradient>
      <View style={styles.content}>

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
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xl },
  banner: { paddingBottom: spacing.xl, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  content: { marginTop: -spacing.lg, padding: spacing.md, gap: spacing.lg, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: spacing.xxs },
  avatar: { width: sizes.avatar, height: sizes.avatar, borderRadius: radii.pill, backgroundColor: colors.primarySoft, marginBottom: spacing.sm, borderWidth: 3, borderColor: colors.glassBorder },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { ...typography.display, color: colors.primary },
  name: { ...typography.title, color: colors.textOnPrimary },
  handle: { ...typography.body, color: colors.textOnDarkMuted },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surface, ...shadow.card },
  statValue: { ...typography.title, color: colors.ink },
  statLabel: { ...typography.caption, color: colors.textMuted },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: sizes.touch + spacing.xs },
  rowText: { ...typography.body, color: colors.text, flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
