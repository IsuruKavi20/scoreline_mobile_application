import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../../components/Button';
import { IconButton } from '../../../components/IconButton';
import { Segmented } from '../../../components/Segmented';
import { Skeleton } from '../../../components/Skeleton';
import { StateView } from '../../../components/StateView';
import { TeamBadge } from '../../../components/TeamBadge';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { AppStackParamList, HomeStackParamList, TeamDetailsProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store';
import { radii, shadow, sizes, spacing, typography } from '../../../theme/tokens';
import { FavouriteButton } from '../../favourites/FavouriteButton';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import { NoteSection } from '../../notes/components/NoteSection';
import { selectNote } from '../../notes/notesSlice';
import { MatchesTab, SquadTab } from '../components/TeamTabs';
import { useTeamByIdQuery } from '../sportsApi';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

const HERO_RATIO = 0.62;
const HERO_MAX = 320;
const DESCRIPTION_LINES = 5;

type Tab = 'overview' | 'matches' | 'squad';
const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'matches', label: 'Matches' },
  { value: 'squad', label: 'Squad' },
] as const;

function Fact({ icon, label, value }: { icon: ComponentProps<typeof Feather>['name']; label: string; value?: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  if (!value) return null;
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <Feather name={icon} size={16} color={colors.primary} />
      <View style={styles.factText}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={styles.factValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export function TeamDetailsScreen({ route, navigation }: TeamDetailsProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { teamId } = route.params;
  const appNavigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { data: team, isLoading, isError, refetch } = useTeamByIdQuery(teamId);
  const isFavourite = useAppSelector(selectIsFavourite(teamId));
  const note = useAppSelector(selectNote(teamId));
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  // Home and Favourites stacks both declare PlayerDetails with the same params,
  // so either stack's navigator can push it.
  const openPlayer = (playerId: string) =>
    (navigation as unknown as NativeStackNavigationProp<HomeStackParamList>).navigate('PlayerDetails', { playerId });
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heroHeight = Math.min(width * HERO_RATIO, HERO_MAX) + insets.top;

  const back = (
    <View style={[styles.topBar, { top: insets.top + spacing.xs }]}>
      <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={navigation.goBack} color={colors.textOnPrimary} background={colors.overlay} />
      {team ? <FavouriteButton team={team} onDark /> : null}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <Skeleton height={heroHeight} radius={0} />
        <View style={styles.content}>
          <Skeleton width="60%" height={28} />
          <Skeleton height={80} />
          <Skeleton height={120} />
        </View>
        {back}
      </View>
    );
  }

  if (isError || !team) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + sizes.touch }]}>
        {isError ? (
          <StateView kind="error" title="Couldn't load this team" message="Check your connection and try again." onRetry={() => refetch()} />
        ) : (
          <StateView kind="empty" icon="help-circle" title="Team not found" message="This team may no longer be available." actionLabel="Go back" onAction={navigation.goBack} />
        )}
        {back}
      </View>
    );
  }

  const hero = team.fanart ?? team.banner;
  const website = team.website;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { height: heroHeight }]}>
          {hero ? (
            <Image source={{ uri: hero }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          ) : null}
          <LinearGradient
            colors={[colors.transparent, colors.overlay, colors.heroEnd]}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.identity}>
            <View style={styles.badgeWrap}>
              <TeamBadge uri={team.badge} size={84} />
            </View>
            <View style={styles.identityText}>
              <Text style={styles.overline}>{team.league.toUpperCase()}</Text>
              <Text style={styles.name} accessibilityRole="header">
                {team.name}
              </Text>
            </View>
          </View>

          <Segmented
            options={TABS}
            value={tab}
            onChange={setTab}
            accessibilityLabel="Team sections"
          />

          {tab === 'overview' ? (
            <View style={styles.tabBody}>
              <View style={styles.facts}>
                <Fact icon="calendar" label="Founded" value={team.formedYear?.toString()} />
                <Fact icon="home" label="Stadium" value={team.stadium} />
                <Fact icon="map-pin" label="Location" value={team.location ?? team.country} />
                <Fact icon="award" label="Sport" value={team.sport} />
              </View>

              <NoteSection
                isFavourite={isFavourite}
                note={note}
                onEdit={() => appNavigation.navigate('NoteEditor', { teamId: team.id, teamName: team.name })}
              />

              {team.description ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>About</Text>
                  <Text style={styles.body} numberOfLines={expanded ? undefined : DESCRIPTION_LINES}>
                    {team.description}
                  </Text>
                  <Pressable
                    onPress={() => setExpanded((e) => !e)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    style={styles.more}
                  >
                    <Text style={styles.moreText}>{expanded ? 'Show less' : 'Read more'}</Text>
                    <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.primary} />
                  </Pressable>
                </View>
              ) : null}

              {website ? (
                <Button
                  label="Official website"
                  icon="external-link"
                  variant="ghost"
                  accessibilityHint="Opens in your browser"
                  onPress={() => {
                    Linking.openURL(website).catch(() => undefined);
                  }}
                />
              ) : null}
            </View>
          ) : null}
          {tab === 'matches' ? <MatchesTab teamId={team.id} /> : null}
          {tab === 'squad' ? <SquadTab teamId={team.id} onOpenPlayer={openPlayer} /> : null}
        </View>
      </ScrollView>
      {back}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xxl },
  hero: { width: '100%', backgroundColor: colors.heroFallback },
  topBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
  },
  identity: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginTop: -56 },
  badgeWrap: { borderRadius: radii.lg, backgroundColor: colors.surface, padding: spacing.xxs, ...shadow.card, shadowColor: colors.shadow },
  identityText: { flex: 1, paddingBottom: spacing.xxs },
  overline: { ...typography.overline, color: colors.primary },
  name: { ...typography.title, color: colors.ink },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fact: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  factText: { flex: 1 },
  factLabel: { ...typography.caption, color: colors.textMuted },
  factValue: { ...typography.bodyStrong, color: colors.text },
  tabBody: { gap: spacing.md },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.subtitle, color: colors.ink },
  body: { ...typography.body, color: colors.text },
  more: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, minHeight: sizes.touch, alignSelf: 'flex-start' },
  moreText: { ...typography.bodyStrong, color: colors.primary },
}));
