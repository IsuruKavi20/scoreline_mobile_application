import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '../../../components/IconButton';
import { Skeleton } from '../../../components/Skeleton';
import { StateView } from '../../../components/StateView';
import type { PlayerDetailsProps } from '../../../navigation/types';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import { usePlayerByIdQuery } from '../sportsApi';

const HERO_HEIGHT = 300;
const BIO_LINES = 6;

type IconName = ComponentProps<typeof Feather>['name'];

function formatBorn(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function StatTile({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  if (!value) return null;
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Feather name={icon} size={16} color={colors.primary} />
      <Text style={styles.tileValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

/** Player profile opened from a team's Squad tab. Receives only the player id. */
export function PlayerDetailsScreen({ route, navigation }: PlayerDetailsProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { data: player, isLoading, isError, refetch } = usePlayerByIdQuery(route.params.playerId);
  const [expanded, setExpanded] = useState(false);

  const back = (
    <View style={[styles.topBar, { top: insets.top + spacing.xs }]}>
      <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={navigation.goBack} color={colors.textOnPrimary} background={colors.overlay} />
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <Skeleton height={HERO_HEIGHT + insets.top} radius={0} />
        <View style={styles.content}>
          <Skeleton width="55%" height={28} />
          <Skeleton height={90} />
          <Skeleton height={140} />
        </View>
        {back}
      </View>
    );
  }

  if (isError || !player) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + sizes.touch }]}>
        {isError ? (
          <StateView kind="error" title="Couldn't load this player" message="Check your connection and try again." onRetry={() => refetch()} />
        ) : (
          <StateView kind="empty" icon="user-x" title="Player not found" message="TheSportsDB has no profile for this player." actionLabel="Go back" onAction={navigation.goBack} />
        )}
        {back}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={[styles.hero, { height: HERO_HEIGHT + insets.top }]}>
          {player.fanart ? (
            <Image source={{ uri: player.fanart }} style={[StyleSheet.absoluteFill, styles.fanart]} contentFit="cover" transition={250} />
          ) : null}
          {player.number ? (
            <Text style={styles.bigNumber} accessible={false}>
              {player.number}
            </Text>
          ) : null}
          {player.photo ? (
            <Image
              source={{ uri: player.photo }}
              style={styles.cutout}
              contentFit="contain"
              transition={250}
              accessibilityLabel={`Photo of ${player.name}`}
            />
          ) : (
            <Feather name="user" size={96} color={colors.textOnDarkMuted} />
          )}
          <LinearGradient colors={[colors.transparent, colors.heroEnd]} style={styles.heroFade} />
        </LinearGradient>

        <View style={styles.content}>
          <View>
            <Text style={styles.overline}>{[player.position, player.team].filter(Boolean).join(' · ').toUpperCase()}</Text>
            <Text style={styles.name} accessibilityRole="header">
              {player.name}
            </Text>
          </View>

          <View style={styles.tiles}>
            <StatTile icon="flag" label="Nation" value={player.nationality} />
            <StatTile icon="calendar" label="Age" value={player.age ? `${player.age}` : undefined} />
            <StatTile icon="hash" label="Shirt" value={player.number} />
          </View>

          <View style={styles.card}>
            {[
              { icon: 'gift' as const, label: 'Born', value: [formatBorn(player.bornOn), player.birthPlace].filter(Boolean).join(' · ') },
              { icon: 'maximize-2' as const, label: 'Height', value: player.height },
              { icon: 'activity' as const, label: 'Weight', value: player.weight },
              { icon: 'navigation' as const, label: 'Preferred side', value: player.foot },
            ]
              .filter((f) => f.value)
              .map((f) => (
                <View key={f.label} style={styles.fact} accessible accessibilityLabel={`${f.label}: ${f.value}`}>
                  <Feather name={f.icon} size={16} color={colors.primary} />
                  <Text style={styles.factLabel}>{f.label}</Text>
                  <Text style={styles.factValue} numberOfLines={2}>
                    {f.value}
                  </Text>
                </View>
              ))}
          </View>

          {player.description ? (
            <View style={styles.card}>
              <Text style={styles.section}>About</Text>
              <Text style={styles.body} numberOfLines={expanded ? undefined : BIO_LINES}>
                {player.description}
              </Text>
              <Pressable
                onPress={() => setExpanded((v) => !v)}
                style={styles.more}
                accessibilityRole="button"
                accessibilityLabel={expanded ? 'Show less' : 'Read more'}
              >
                <Text style={styles.moreText}>{expanded ? 'Show less' : 'Read more'}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
      {back}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xxl },
  topBar: { position: 'absolute', left: spacing.md, right: spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  hero: { alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  fanart: { opacity: 0.25 },
  bigNumber: {
    position: 'absolute',
    right: spacing.lg,
    top: '22%',
    fontSize: 140,
    lineHeight: 150,
    fontWeight: '900',
    fontStyle: 'italic',
    color: colors.glass,
  },
  cutout: { width: '80%', maxWidth: 320, height: '78%' },
  heroFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 80 },
  content: { padding: spacing.md, gap: spacing.md, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  overline: { ...typography.overline, color: colors.primary },
  name: { ...typography.display, color: colors.ink },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileValue: { ...typography.subtitle, color: colors.ink },
  tileLabel: { ...typography.caption, color: colors.textMuted },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 },
  factLabel: { ...typography.caption, color: colors.textMuted, width: 110 },
  factValue: { ...typography.bodyStrong, color: colors.ink, flex: 1 },
  section: { ...typography.subtitle, color: colors.ink },
  body: { ...typography.body, color: colors.text },
  more: { minHeight: sizes.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  moreText: { ...typography.button, color: colors.primary },
}));
