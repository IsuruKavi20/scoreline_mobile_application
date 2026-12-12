import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shallowEqual } from 'react-redux';

import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';
import { confirmDestructive } from '../../lib/confirm';
import { safeHttpsUrl } from '../../lib/sanitize';
import type { AppStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store';
import { clearLocalData, signOut } from '../../store/session';
import { radii, shadow, sizes, spacing, typography } from '../../theme/tokens';
import { selectNotesCount } from '../notes/notesSlice';
import { photoExists } from '../notes/photoService';
import { LeagueChips } from '../teams/components/LeagueChips';
import { LEAGUES } from '../teams/leagues';
import { Segmented } from '../../components/Segmented';
import { themeModeChanged, type ThemeMode } from '../settings/settingsSlice';
import { defaultLeagueChanged, hapticsToggled, selectDisplayName } from './profileSlice';
import { createThemedStyles, useTheme } from '../../theme/ThemeProvider';

type IconName = ComponentProps<typeof Feather>['name'];

function Stat({ value, label, icon }: { value: number; label: string; icon: IconName }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Feather name={icon} size={18} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

interface RowProps {
  icon: IconName;
  label: string;
  detail?: string;
  tone?: 'default' | 'success' | 'danger';
  onPress?: () => void;
  right?: ReactNode;
}

function Row({ icon, label, detail, tone = 'default', onPress, right }: RowProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const color = tone === 'danger' ? colors.danger : tone === 'success' ? colors.success : colors.primary;
  const content = (
    <>
      <View style={[styles.rowIcon, tone === 'danger' && styles.rowIconDanger, tone === 'success' && styles.rowIconSuccess]}>
        <Feather name={icon} size={18} color={color} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, tone === 'danger' && styles.danger]}>{label}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      {right ?? (onPress ? <Feather name="chevron-right" size={20} color={colors.textMuted} /> : null)}
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.row} accessible={!right} accessibilityLabel={detail ? `${label}, ${detail}` : label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={detail}
      android_ripple={{ color: colors.surfaceAlt }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

function Divider() {
  const styles = useStyles();
  return <View style={styles.divider} />;
}

const THEME_OPTIONS: readonly { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ProfileScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((s) => s.settings.themeMode);
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const user = useAppSelector((s) => s.auth.user);
  const expiresAt = useAppSelector((s) => s.auth.expiresAt);
  const profile = useAppSelector((s) => s.profile);
  const names = useAppSelector(selectDisplayName, shallowEqual);
  const favouriteCount = useAppSelector((s) => s.favourites.items.length);
  const notesCount = useAppSelector(selectNotesCount);
  const photoCount = useAppSelector((s) => Object.values(s.notes.byTeamId).filter((n) => n.photoUri).length);

  if (!user) return null;
  const avatar = photoExists(profile.avatarUri) ? profile.avatarUri : safeHttpsUrl(user.image);
  const expiry = expiresAt
    ? new Date(expiresAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : undefined;

  const confirmLogout = () =>
    confirmDestructive({
      title: 'Sign out?',
      message: 'Your favourites and notes stay saved on this device for next time.',
      confirmLabel: 'Sign out',
      onConfirm: () => dispatch(signOut(undefined)),
    });

  const confirmClear = () =>
    confirmDestructive({
      title: 'Clear my data?',
      message: `This permanently deletes ${favouriteCount} favourites, ${notesCount} notes with their photos, and your profile edits from this device. It can't be undone.`,
      confirmLabel: 'Delete everything',
      onConfirm: () => {
        dispatch(clearLocalData(user.id))
          .then(() => toast.show({ message: 'Your data was removed from this device', icon: 'trash-2' }))
          .catch(() => undefined);
      },
    });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <LinearGradient
        colors={[colors.heroStart, colors.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.banner, { paddingTop: insets.top + spacing.lg }]}
      >
        <View style={styles.ring} />
        <View style={styles.hero}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} accessibilityLabel="Your profile picture" />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.initials}>{names.firstName.charAt(0)}</Text>
            </View>
          )}
          <Text style={styles.name} accessibilityRole="header">
            {names.firstName} {names.lastName}
          </Text>
          <Text style={styles.handle}>@{user.username}</Text>
          {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Feather name="edit-2" size={16} color={colors.textOnPrimary} />
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.stats}>
          <Stat value={favouriteCount} label="Favourites" icon="heart" />
          <Stat value={notesCount} label="Notes" icon="edit-3" />
          <Stat value={photoCount} label="Photos" icon="image" />
        </View>

        <Section title="PREFERENCES">
          <View style={styles.prefBlock}>
            <Text style={styles.rowLabel}>Home league</Text>
            <Text style={styles.rowDetail}>Shown first when you open the app.</Text>
          </View>
          <LeagueChips
            leagues={LEAGUES}
            selected={profile.defaultLeague}
            onSelect={(league) => {
              dispatch(defaultLeagueChanged(league));
              toast.show({ message: `${LEAGUES.find((l) => l.name === league)?.label ?? league} is now your home league` });
            }}
          />
          <Divider />
          <View style={styles.prefBlock}>
            <Text style={styles.rowLabel}>Appearance</Text>
            <Text style={styles.rowDetail}>System follows your phone&apos;s light or dark setting.</Text>
          </View>
          <View style={styles.prefControl}>
            <Segmented
              options={THEME_OPTIONS}
              value={themeMode}
              onChange={(mode) => {
                dispatch(themeModeChanged(mode));
              }}
              accessibilityLabel="Appearance"
            />
          </View>
          <Divider />
          <Row
            icon="smartphone"
            label="Haptic feedback"
            detail="Subtle vibration on taps"
            right={
              <Switch
                value={profile.hapticsEnabled}
                onValueChange={(v) => {
                  dispatch(hapticsToggled(v));
                }}
                trackColor={{ true: colors.primary, false: colors.border }}
                accessibilityLabel="Haptic feedback"
              />
            }
          />
        </Section>

        <Section title="ACCOUNT & SECURITY">
          <Row icon="mail" label="Email" detail={user.email} />
          <Divider />
          <Row
            icon="shield"
            tone="success"
            label="Session protected"
            detail={`Token kept in the device keystore${expiry ? ` · ends ${expiry}` : ''}`}
          />
          <Divider />
          <Row icon="lock" label="Private storage" detail="Notes and photos stay on this device" />
        </Section>

        <Section title="DATA">
          <Row
            icon="trash-2"
            tone="danger"
            label="Clear my data"
            detail="Delete favourites, notes and photos on this device"
            onPress={confirmClear}
          />
        </Section>

        <Button label="Sign out" icon="log-out" variant="danger" onPress={confirmLogout} />
        <Text style={styles.footer}>Scoreline 1.0 · data by TheSportsDB · auth by DummyJSON</Text>
      </View>
    </ScrollView>
  );
}

const ICON_BOX = 36;

const useStyles = createThemedStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xxl },
  banner: { paddingBottom: spacing.xl + spacing.md, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl, overflow: 'hidden' },
  ring: { position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 2, borderColor: colors.glassBorder, left: -90, top: -60 },
  hero: { alignItems: 'center', gap: spacing.xxs, paddingHorizontal: spacing.lg },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.sm,
    borderWidth: 3,
    borderColor: colors.glassBorder,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { ...typography.display, color: colors.primary },
  name: { ...typography.title, color: colors.textOnPrimary },
  handle: { ...typography.body, color: colors.textOnDarkMuted },
  bio: { ...typography.body, color: colors.textOnPrimary, textAlign: 'center', marginTop: spacing.xs, maxWidth: 360 },
  editButton: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.touch - 4,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  editText: { ...typography.button, fontSize: 14, color: colors.textOnPrimary },
  content: { marginTop: -spacing.xl, padding: spacing.md, gap: spacing.lg, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surface, ...shadow.card, shadowColor: colors.shadow },
  statValue: { ...typography.title, color: colors.ink },
  statLabel: { ...typography.caption, color: colors.textMuted },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.overline, color: colors.textMuted, paddingHorizontal: spacing.xxs },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, overflow: 'hidden', paddingVertical: spacing.xxs },
  prefBlock: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: 2 },
  prefControl: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: sizes.touch + spacing.md, paddingHorizontal: spacing.md },
  rowIcon: { width: ICON_BOX, height: ICON_BOX, borderRadius: radii.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  rowIconDanger: { backgroundColor: colors.dangerSoft },
  rowIconSuccess: { backgroundColor: colors.successSoft },
  rowText: { flex: 1, paddingVertical: spacing.xs },
  rowLabel: { ...typography.bodyStrong, color: colors.ink },
  rowDetail: { ...typography.caption, color: colors.textMuted },
  danger: { color: colors.danger },
  pressed: { opacity: 0.7 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: spacing.md + ICON_BOX + spacing.sm },
  footer: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
}));
