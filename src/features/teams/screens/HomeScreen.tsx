import { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StateView } from '../../../components/StateView';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store';
import { colors, sizes, spacing, typography } from '../../../theme/tokens';
import { LeagueChips } from '../components/LeagueChips';
import { TeamCard } from '../components/TeamCard';
import { TeamCardSkeleton } from '../components/TeamCardSkeleton';
import { DEFAULT_LEAGUE, LEAGUES } from '../leagues';
import { useTeamsByLeagueQuery } from '../sportsApi';
import type { Team } from '../types';

const SKELETON_COUNT = 6;

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const [league, setLeague] = useState(DEFAULT_LEAGUE);
  const firstName = useAppSelector((s) => s.auth.user?.firstName ?? '');
  const notes = useAppSelector((s) => s.notes.byTeamId);
  const { data, isLoading, isFetching, isError, refetch: refetchQuery } = useTeamsByLeagueQuery(league);
  const refetch = useCallback(() => {
    refetchQuery();
  }, [refetchQuery]);
  const { width } = useWindowDimensions();
  const columns = width >= sizes.wideBreakpoint ? 2 : 1;

  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );

  const renderItem: ListRenderItem<Team> = useCallback(
    ({ item }) => (
      <View style={styles.cell}>
        <TeamCard team={item} onPress={openTeam} hasNote={Boolean(notes[item.id])} />
      </View>
    ),
    [openTeam, notes],
  );

  const leagueLabel = LEAGUES.find((l) => l.name === league)?.label ?? league;

  const header = (
    <View style={styles.header}>
      <Text style={styles.greeting}>
        {greeting(new Date().getHours())}
        {firstName ? `, ${firstName}` : ''}
      </Text>
      <Text style={styles.title} accessibilityRole="header">
        Discover teams
      </Text>
    </View>
  );

  const body = () => {
    if (isLoading) {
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
          title="Couldn't load teams"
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
        contentContainerStyle={styles.list}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <StateView
            kind="empty"
            icon="search"
            title="No teams found"
            message={`We couldn't find any teams in ${leagueLabel} right now.`}
            actionLabel="Refresh"
            onAction={refetch}
          />
        }
        ListFooterComponent={
          data && data.length > 0 ? (
            <Text style={styles.footer}>
              Showing {data.length} teams · data by TheSportsDB
            </Text>
          ) : undefined
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {header}
      <LeagueChips leagues={LEAGUES} selected={league} onSelect={setLeague} />
      <View style={styles.flex}>{body()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.xs },
  greeting: { ...typography.caption, color: colors.textMuted },
  title: { ...typography.display, color: colors.ink },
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
  footer: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});
