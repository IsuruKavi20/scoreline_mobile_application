import { useCallback, useState } from 'react';
import {
  FlatList,
  Keyboard,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
  type ListRenderItem,
} from 'react-native';
import { shallowEqual } from 'react-redux';

import { HeroHeader } from '../../../components/HeroHeader';
import { SearchBar } from '../../../components/SearchBar';
import { StateView } from '../../../components/StateView';
import { useDebouncedValue } from '../../../lib/useDebouncedValue';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store';
import { sizes, spacing, typography } from '../../../theme/tokens';
import { selectDisplayName } from '../../profile/profileSlice';
import { LeagueChips } from '../components/LeagueChips';
import { TeamCard } from '../components/TeamCard';
import { TeamCardSkeleton } from '../components/TeamCardSkeleton';
import { LEAGUES } from '../leagues';
import { SEARCH_MIN_LENGTH, useSearchTeamsQuery, useTeamsByLeagueQuery } from '../sportsApi';
import type { Team } from '../types';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

const SKELETON_COUNT = 6;
const SEARCH_DEBOUNCE_MS = 450;

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const defaultLeague = useAppSelector((s) => s.profile.defaultLeague);
  const [league, setLeague] = useState(defaultLeague);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const isSearching = debouncedQuery.length >= SEARCH_MIN_LENGTH;

  const { firstName } = useAppSelector(selectDisplayName, shallowEqual);
  const notes = useAppSelector((s) => s.notes.byTeamId);

  const leagueQuery = useTeamsByLeagueQuery(league, { skip: isSearching });
  const searchQuery = useSearchTeamsQuery(debouncedQuery, { skip: !isSearching });
  const active = isSearching ? searchQuery : leagueQuery;
  const { data, isLoading, isFetching, isError } = active;
  const showSkeleton = isLoading || (isSearching && isFetching && !data);

  const refetch = useCallback(() => {
    active.refetch();
  }, [active]);
  const { width } = useWindowDimensions();
  const columns = width >= sizes.wideBreakpoint ? 2 : 1;

  const openTeam = useCallback(
    (teamId: string) => {
      Keyboard.dismiss();
      navigation.navigate('TeamDetails', { teamId });
    },
    [navigation],
  );

  const renderItem: ListRenderItem<Team> = useCallback(
    ({ item }) => (
      <View style={styles.cell}>
        <TeamCard team={item} onPress={openTeam} hasNote={Boolean(notes[item.id])} />
      </View>
    ),
    [openTeam, notes, styles.cell],
  );

  const leagueLabel = LEAGUES.find((l) => l.name === league)?.label ?? league;
  const typing = query.trim() !== debouncedQuery;

  const body = () => {
    if (showSkeleton) {
      return (
        <View style={styles.list}>
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <TeamCardSkeleton key={i} />
          ))}
        </View>
      );
    }
    if (isError && !data) {
      return (
        <StateView
          kind="error"
          title={isSearching ? 'Search failed' : "Couldn't load teams"}
          message="Check your internet connection and try again."
          onRetry={refetch}
        />
      );
    }
    return (
      <FlatList
        key={columns}
        data={data ?? []}
        keyExtractor={(t) => t.id}
        renderItem={renderItem}
        numColumns={columns}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        ListHeaderComponent={
          <Text style={styles.sectionLabel} accessibilityRole="header">
            {isSearching ? `Results for “${debouncedQuery}”` : leagueLabel}
          </Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          isSearching ? (
            <StateView
              kind="empty"
              icon="search"
              title="No teams match"
              message={`Nothing found for “${debouncedQuery}”. Try a shorter name, like “Madrid” or “Lakers”.`}
              actionLabel="Clear search"
              onAction={() => setQuery('')}
            />
          ) : (
            <StateView
              kind="empty"
              icon="inbox"
              title="No teams found"
              message={`We couldn't find any teams in ${leagueLabel} right now.`}
              actionLabel="Refresh"
              onAction={refetch}
            />
          )
        }
        ListFooterComponent={
          data && data.length > 0 ? (
            <Text style={styles.footer}>
              {data.length} {data.length === 1 ? 'team' : 'teams'} · data by TheSportsDB
            </Text>
          ) : undefined
        }
      />
    );
  };

  return (
    <View style={styles.safe}>
      <HeroHeader
        eyebrow={`${greeting(new Date().getHours())}${firstName ? `, ${firstName}` : ''}`}
        title="Discover teams"
      >
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search any team" />
        {isSearching || typing ? (
          <Text style={styles.searchHint}>
            {typing ? 'Searching…' : 'Clear the search to browse by league'}
          </Text>
        ) : (
          <LeagueChips leagues={LEAGUES} selected={league} onSelect={setLeague} onDark />
        )}
      </HeroHeader>
      <View style={styles.flex}>{body()}</View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
    width: '100%',
    maxWidth: sizes.maxContentWidth * 1.6,
    alignSelf: 'center',
  },
  columns: { gap: spacing.sm },
  cell: { flex: 1 },
  sectionLabel: { ...typography.overline, color: colors.textMuted, marginBottom: spacing.xxs },
  searchHint: {
    ...typography.caption,
    color: colors.textOnDarkMuted,
    paddingHorizontal: spacing.md,
    minHeight: sizes.touch - 4,
    textAlignVertical: 'center',
    paddingTop: spacing.sm,
  },
  footer: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
}));
